/** Drops invisible characters, which can hide instructions from people. */
export const visibleText = (s: string) =>
  s.replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff\u{e0000}-\u{e007f}]/gu, "");

/** The language something was written in. */
export const languageOf = (s: string) => (/\p{Script=Han}/u.test(s) ? "zh" : "en");
