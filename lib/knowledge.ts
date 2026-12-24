// The assistant's knowledge base. Add to it whenever visitors ask something it
// can't answer.
//
// The assistant may only answer from three places: this file, the court
// listings in courtResources.ts, and open Find a Game posts. If a question
// matches none of them it gets a fixed "I can't help with that" message, so a
// missing answer here means a refusal, never a guess.
//
// Answers about this website are below. Tennis guides (gear, stringing, lessons,
// leagues, by player level) are in tennisGuides.ts.
//
// To add an entry, copy one and change:
//   id        short-name-with-dashes, unique
//   question  what a visitor would ask; this is how the assistant finds it
//   answer    everything it may say on the subject, in English (it translates)
// Entries are public: don't put anything private in them.

import { GUIDES, type Guide } from "./tennisGuides";

export type KnowledgeEntry = Pick<Guide, "id" | "question" | "answer"> &
  Partial<Pick<Guide, "level" | "links" | "checked">>;

const SITE: KnowledgeEntry[] = [
  {
    id: "what-this-assistant-does",
    question: "What can this assistant do? Can it book a court, see live availability, or contact a player?",
    answer:
      "It finds courts around Greater Boston, explains how to reserve them, shows open Find a Game posts, and answers common questions about gear, stringing, lessons and leagues for beginner, intermediate and advanced players. It cannot book a court, see live availability, post a request, contact a player, or share a player's name or contact details. Visitors do those themselves through the links and at #play.",
  },
  {
    id: "ntrp-ratings",
    question: "What do NTRP ratings mean? What is my level?",
    answer:
      "NTRP is a tennis skill scale from 1.0 to 7.0. Roughly: 2.5 is a beginner who can keep a slow rally going; 3.0 is fairly consistent on medium-paced shots; 3.5 has dependable direction on moderate shots and is building depth and variety; 4.0 has dependable strokes on both sides with depth and control; 4.5 and up uses power and spin well and can vary tactics. On this site players rate themselves. Partners within about half a point usually make for an even match.",
  },
  {
    id: "post-a-game",
    question: "How do I find a partner or post on Find a Game?",
    answer:
      "Open Find a Game (#play), enter your name, and describe the game in your own words in English or Chinese: day, time, town, singles or doubles, and your level. You can also set your playing ZIP, travel distance and partner level limits. The page then shows players who fit. Posts stay up for 14 days unless you close them.",
  },
  {
    id: "contact-privacy",
    question: "Is my contact information public on Find a Game? How do I contact a player?",
    answer:
      "Adding a contact is optional. If you add one, it shows publicly on the Find a Game board, so only share what you are comfortable with. To reach a player, first post your own game at #play. If it fits theirs, they appear under your matches with buttons to message them, share or copy an introduction. You send the message yourself from your own app.",
  },
  {
    id: "close-a-post",
    question: "How do I remove or close my Find a Game post?",
    answer:
      "Open Find a Game (#play) on the same device and browser you posted from and choose Close this post on your own post. Otherwise it expires after 14 days.",
  },
  {
    id: "site-pages",
    question: "Where are the tournament scores, schedule, court map, teams or photos on this website?",
    answer:
      "Live scores: #scores. Timetable: #schedule. Tournament court map: #courts. Teams: #roster. Photo gallery: #gallery. Book a court: #book. Find a partner: #play. The button at the top right switches between English and Chinese.",
  },
  {
    id: "winter-play",
    question: "Where can I play in winter? When are outdoor courts open?",
    answer:
      "Most outdoor courts in the directory take bookings from about April to November, and nets may come down after that. In winter, look at the indoor listings open to non-members, and confirm hours and prices with the club.",
  },
];

export const KNOWLEDGE: KnowledgeEntry[] = [...SITE, ...GUIDES];
