import type { BookingAccess, BookingMethod } from "./courtResources";
import type { DictKey } from "./i18n";

// Shared by the Book a Court page and the chat box.

export const METHOD: Record<BookingMethod, { label: DictKey; action: DictKey }> = {
  online: { label: "methodOnline", action: "openBooking" },
  request: { label: "methodRequest", action: "openRequest" },
  walkup: { label: "methodWalkup", action: "openDetails" },
};

export const ACCESS: Record<BookingAccess, DictKey> = {
  anyone: "accessAnyone",
  residents: "accessResidents",
  ask: "accessAsk",
};

/** "781-729-4040 x2" as a dialable link. */
export const telHref = (phone: string) =>
  `tel:${phone.replace(/\s*x/, ",").replace(/[^\d,]/g, "")}`;
