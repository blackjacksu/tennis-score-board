"use client";

import Link from "next/link";
import { useState } from "react";
import ChatBox from "@/components/ChatBox";
import { GuideResult, Picture } from "@/components/ChatResults";
import Header from "@/components/Header";
import SessionView from "@/components/SessionView";
import { current, useToday } from "@/lib/current";
import { GUIDE_CARDS } from "@/lib/guideCards";
import { GUIDE_PAGES, LEARN_GROUPS, LEARN_TOPICS } from "@/lib/guidePages";
import { useI18n } from "@/lib/i18n";
import { learnPath } from "@/lib/learnPath";
import { searchTopics } from "@/lib/learnSearch";
import { sessionOf, SESSIONS } from "@/lib/sessions";

function Tiles({ ids }: { ids: string[] }) {
  const { lang } = useI18n();
  return (
    <div className="chat-topics learn-tiles">
      {ids.map((id) => (
        <Link key={id} href={learnPath(lang, id)}>
          <span className="guide-pic"><Picture card={GUIDE_CARDS[id]} tile /></span>
          <span>{GUIDE_CARDS[id].title[lang]}</span>
        </Link>
      ))}
    </div>
  );
}

/** One block per session, numbered in the order to learn them. */
function SessionBlocks() {
  const { t, lang } = useI18n();
  return (
    <div className="session-blocks">
      {SESSIONS.map((s, i) => (
        <Link key={s.id} href={learnPath(lang, s.id)}>
          <span className="guide-pic"><Picture card={GUIDE_CARDS[s.id]} />{s.scene && <em>{t("in3d")}</em>}</span>
          <span><b>{i + 1}</b><span><strong>{s.title[lang]}</strong><span>{s.goal[lang]}</span></span></span>
        </Link>
      ))}
    </div>
  );
}

export function LearnIndex() {
  const { t, lang } = useI18n();
  const [query, setQuery] = useState("");
  const found = searchTopics(query);
  return (
    <main className="site-frame learn" lang={lang === "zh" ? "zh-TW" : "en"}>
      <Header subtitle={t("learn")} />
      <p>{t("learnIntro")}</p>
      <input
        type="search"
        className="learn-search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label={t("learnSearch")}
        placeholder={t("learnSearch")}
      />
      <div role="status">
        {query.trim() && (found.length ? <Tiles ids={found} /> : <p>{t("learnNone")}</p>)}
      </div>
      {!query.trim() && LEARN_GROUPS.map(({ title, ids, sessions }) => (
        <section key={title.en}>
          <h2>{title[lang]}</h2>
          {sessions ? <SessionBlocks /> : <Tiles ids={ids} />}
        </section>
      ))}
      <ChatBox />
    </main>
  );
}

export function LearnTopic({ id }: { id: string }) {
  const { t, lang } = useI18n();
  const today = useToday();
  const session = sessionOf(id);
  const checked = LEARN_TOPICS.find((g) => g.id === id)?.checked;
  const next = (GUIDE_CARDS[id].next ?? []).filter((n) => LEARN_TOPICS.some((g) => g.id === n));
  return (
    <main className="site-frame learn" lang={lang === "zh" ? "zh-TW" : "en"}>
      <Header />
      <Link className="chat-link" href={learnPath(lang)}>← {t("learnAll")}</Link>
      {session ? <SessionView key={id} session={session} /> : <div className="chat-reply"><GuideResult id={id} full /></div>}
      {GUIDE_PAGES[id] && (
        <div className="learn-sections">
          {GUIDE_PAGES[id].map((s) => (
            <section key={s.heading.en}>
              <h2>{s.heading[lang]}</h2>
              <ul>{current(s.lines, today).map((l) => <li key={l.en}>{l[lang]}</li>)}</ul>
            </section>
          ))}
        </div>
      )}
      {next.length > 0 && <section><h2>{t("chatNext")}</h2><Tiles ids={next} /></section>}
      <p className="court-note">{checked && !session && t("learnChecked", { date: checked })} {t("learnAsk")}</p>
      <ChatBox />
    </main>
  );
}
