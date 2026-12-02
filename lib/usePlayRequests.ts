"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { closePlayRequest, postPlayRequest } from "@/app/play/actions";
import { consistentLimits, validOverrides, type PreferenceOverrides } from "./partnerPreferences";
import { getClientId } from "./clientId";
import { demoPlayRequests } from "./demoData";
import { heuristicParse, type ContactChannel, type PlayRequest } from "./matchmaking";
import { getSupabase, isDemoMode, isSupabaseConfigured } from "./supabase";

/** The poster's own calendar date, so "Thursday" resolves in their timezone. */
export function localToday(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export type PostDraft = {
  overrides?: PreferenceOverrides;
  authorName: string;
  rawText: string;
  contactChannel: ContactChannel;
  contactHandle: string;
};

export function usePlayRequests() {
  const [requests, setRequests] = useState<PlayRequest[]>([]);
  const [recent, setRecent] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [clientId, setClientId] = useState("");

  useEffect(() => {
    setClientId(getClientId());
  }, []);

  useEffect(() => {
    if (isDemoMode) {
      setRequests(demoPlayRequests);
      setLoading(false);
      return;
    }
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    const supabase = getSupabase();
    let cancelled = false;

    async function load() {
      const { data } = await supabase
        .from("play_requests")
        .select("*")
        .neq("status", "closed")
        .order("created_at", { ascending: false });
      if (cancelled) return;
      setRequests((data as PlayRequest[]) ?? []);
      setLoading(false);
    }
    load();
    async function activity() {
      const {data} = await supabase.from("play_presence").select("id");
      if (!cancelled) setRecent(new Set((data ?? []).map(row => row.id as string)));
    }
    activity();
    const interval = window.setInterval(activity, 15000);

    const channel = supabase
      .channel("play-requests-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "play_requests" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as PlayRequest;
            setRequests((prev) =>
              prev.some((r) => r.id === row.id) ? prev : [row, ...prev]
            );
          } else if (payload.eventType === "UPDATE") {
            const row = payload.new as PlayRequest;
            setRequests((prev) =>
              row.status === "closed"
                ? prev.filter((r) => r.id !== row.id)
                : prev.map((r) => (r.id === row.id ? row : r))
            );
          } else if (payload.eventType === "DELETE") {
            const old = payload.old as { id: number };
            setRequests((prev) => prev.filter((r) => r.id !== old.id));
          }
        }
      )
      .subscribe();

    return () => {
      clearInterval(interval);
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, []);

  const post = useCallback(
    async (draft: PostDraft): Promise<{ ok: boolean; error?: string }> => {
      if (!clientId) return { ok: false, error: "BAD_CLIENT" };
      const authorName = draft.authorName.trim();
      const rawText = draft.rawText.trim();
      if (authorName === "") return { ok: false, error: "NAME_REQUIRED" };
      if (rawText === "") return { ok: false, error: "TEXT_REQUIRED" };

      setPosting(true);
      try {
        // Without a database there's nothing to post to, so demo mode parses
        // in the browser and keeps the request in memory. Same matching, same
        // UI — it just doesn't outlive the tab.
        if (isDemoMode || !isSupabaseConfigured) {
          const parsed = heuristicParse(rawText, localToday());
          const preferences = {...parsed.preferences,...draft.overrides};
          if (!validOverrides(draft.overrides ?? {}) || !consistentLimits(preferences)) {
            return {ok:false,error:"BAD_LIMITS"};
          }
          if (preferences.zip) {
            const response = await fetch("/api/zip/" + preferences.zip);
            if (response.ok) preferences.center = (await response.json()).center;
          }
          const local: PlayRequest = {
            ...parsed, preferences,
            id: Date.now(),
            author_name: authorName,
            raw_text: rawText,
            contact_channel: draft.contactChannel,
            contact_handle:
              draft.contactChannel === "none"
                ? null
                : draft.contactHandle.trim() || null,
            status: "open",
            client_id: clientId,
            created_at: new Date().toISOString(),
          };
          setRequests((prev) => [local, ...prev]);
          return { ok: true };
        }

        const result = await postPlayRequest({
          authorName,
          overrides: draft.overrides,
          rawText,
          contactChannel: draft.contactChannel,
          contactHandle: draft.contactHandle,
          clientId,
          todayIso: localToday(),
        });
        if (!result.ok) return { ok: false, error: result.error };
        setRequests((prev) =>
          prev.some((r) => r.id === result.request.id)
            ? prev
            : [result.request, ...prev]
        );
        return { ok: true };
      } catch {
        return {ok:false,error:"POST_FAILED"};
      } finally {
        setPosting(false);
      }
    },
    [clientId]
  );

  const close = useCallback(
    async (id: number) => {
      setRequests((prev) => prev.filter((r) => r.id !== id));
      if (isDemoMode || !isSupabaseConfigured) return;
      await closePlayRequest(id, clientId);
    },
    [clientId]
  );

  const openRequests = useMemo(
    () => requests.filter((r) => r.status === "open" && (!r.expires_at || Date.parse(r.expires_at) > Date.now())),
    [requests, recent]
  );

  return { recent, requests: openRequests, loading, posting, clientId, post, close };
}
