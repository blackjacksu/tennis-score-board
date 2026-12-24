// Tennis guides for the assistant, grouped by who asks. They are read through
// lib/knowledge.ts, which explains how entries work.
//
// Shops, prices and class dates go out of date: recheck an entry against its
// source, then change `checked`. Say in the answer when a detail was never
// confirmed with the operator. Everything here is public, so use business
// contacts only, never a person's name or personal email.

import { sessionAnswer, SESSIONS } from "./sessions";

export type GuideLevel = "all" | "beginner" | "intermediate" | "advanced";

export type Guide = {
  id: string;
  level: GuideLevel;
  question: string;
  answer: string;
  /** Pages worth sending someone to. These become clickable in the chat. */
  links?: string[];
  /** Where the facts came from. For us, not shown to visitors. */
  sources: string[];
  /** YYYY-MM-DD the sources were read. */
  checked: string;
};

const NEWTON_WINTER = "https://newtonma.myrec.com/info/activities/program_details.aspx?ProgramID=30709";
const NEWTON_PRIVATE = "https://newtonma.myrec.com/info/activities/program_details.aspx?ProgramID=30402";
const FRAMINGHAM = "https://framinghamma.myrec.com/info/activities/program_details.aspx?ProgramID=30086";
const SPORTSMENS_ADULT = "https://sportsmenstennis.org/adult/";
const SOCIAL_LEAGUE = "https://tennisintheparks.com/adult-social-tennis-leagues/";
const LTA_RACKET = "https://www.lta.org.uk/play/tennis-equipment-guide/choosing-the-right-tennis-racket-for-you-expert-guide/";
const LTA_STRINGS = "https://www.lta.org.uk/play/tennis-equipment-guide/the-ultimate-guide-to-tennis-strings/";
const LTA_SHOES = "https://www.lta.org.uk/play/tennis-equipment-guide/find-the-right-tennis-shoes-for-you-essential-guide/";
const GRIPS = "https://tennisexpress.com/blogs/news/tennis-grips-guide";
const RESTRING = "https://tennisexpress.com/blogs/news/how-often-should-you-restring-and-how-to-care-for-your-racquet";
const POLY = "https://www.tennis.com/news/articles/double-edged-sword-the-risk-vs-reward-proposition-of-polyester-strings";
const checked = "2026-12-23";

export const GUIDES: Guide[] = [
  // ---- Everyone ----
  {
    id: "where-to-restring",
    level: "all",
    question: "Where can I get my racquet strung or restrung around Boston? How much does it cost and how long does it take?",
    answer:
      "Newton: Boston Racket Stringing, 617-990-2330, lists $30 with a synthetic gut string and $40 with a polyester one. Newton: Boston Ski + Tennis, 153 Needham St, 617-964-0820; a directory lists $26 labor plus string, with a one-hour service for $25 more, not confirmed with the shop. Belmont: Tennis & Squash Shop, 131 Belmont St; prices not confirmed. Cambridge: Cambridge Tennis Stringing, 1620 Massachusetts Ave, 617-902-0217; prices not confirmed. Wilmington: M & M Tennis Services works from home, takes about 48 hours, picks up around Boston and the North Shore (two racquets minimum, or a surcharge for one), and does not string customers' own string. Call first: hours, prices and turnaround change.",
    links: ["https://www.bostonracketstringing.com/", "https://www.mmtennisshop.com/", "https://bostonskiandtennis.com/tennis/"],
    sources: ["https://www.bostonracketstringing.com/", "https://www.mmtennisshop.com/", "Web listings for the other three shops"],
    checked,
  },
  {
    id: "what-to-tell-the-stringer",
    level: "all",
    question: "What do I ask for when I get my racquet strung? What tension should I choose?",
    answer:
      "Tell the stringer your level, how often you play, whether your arm ever hurts, and what you want more of: comfort, power, control or spin. For tension, start in the middle of the range printed on the frame, usually near the throat, and adjust next time. Lower tension gives more power and less control; higher tension the reverse. Most racquets are strung somewhere between 40 and 65 pounds. Write down the string and tension you got so you can compare.",
    sources: [LTA_STRINGS, "Tennis Warehouse string tension guide (search summary)"],
    checked,
  },
  {
    id: "wrap-an-overgrip",
    level: "all",
    question: "How do I wrap or change an overgrip (racquet grip tape)? How often should I replace it?",
    answer:
      "1. Take off the old overgrip but leave the base grip on the handle. 2. Peel the backing off the new one and find the tapered end. 3. Lay the tapered end flat at the butt cap and make one full turn around the bottom. 4. Wrap upward at a steady angle with light, even tension, overlapping about 1/8 to 1/4 inch each turn. 5. At the top, cut the extra at an angle and secure it with the finishing tape. Wrap in the direction that keeps the overlapping edges from catching your palm; it is opposite for right- and left-handers. Pulling too hard and uneven overlap cause most bad wraps, so unwind and redo it before taping. Replace it when it looks shiny or dirty, feels slick or tears: every week or two if you play a few times a week.",
    links: [GRIPS],
    sources: [GRIPS, "https://au.wilson.com/pages/how-to-change-your-tennis-overgrip"],
    checked,
  },
  {
    id: "overgrip-or-replacement-grip",
    level: "all",
    question: "What is the difference between an overgrip and a replacement grip? Tacky or dry?",
    answer:
      "The replacement grip is the thicker, adhesive base layer that sets the handle's shape and cushion. The overgrip is a thin layer without adhesive that goes on top for tack or sweat control, and is changed far more often. Tacky overgrips suit dry hands, cool weather and indoor play; dry ones suit sweaty hands and summer. Replace the base grip when it feels flat or worn smooth: every few months if you play three or more times a week, six months or more if you play weekly.",
    links: [GRIPS],
    sources: [GRIPS],
    checked,
  },
  {
    id: "arm-or-elbow-pain",
    level: "all",
    question: "My elbow, arm or shoulder hurts from tennis. Could it be my racquet or strings? What about tennis elbow?",
    answer:
      "This assistant can't give medical advice: if pain persists, see a doctor or physical therapist, and rest from what hurts. On equipment, have a shop check that your grip size fits, since a handle that is too small makes you squeeze harder. Polyester strings are firm and generally a poor choice for players with arm trouble; softer multifilament or natural gut strings are the usual alternatives. Old strings are worth replacing too.",
    links: ["https://orthoinfo.aaos.org/en/diseases--conditions/tennis-elbow-lateral-epicondylitis/"],
    sources: ["https://orthoinfo.aaos.org/en/diseases--conditions/tennis-elbow-lateral-epicondylitis/", GRIPS, LTA_STRINGS],
    checked,
  },
  // Strokes and footwork come from the practice sessions (sessions.ts).
  ...SESSIONS.map((s): Guide => ({
    id: s.id,
    level: ["sweet-spot", "hold-the-racquet", "split-step", "keep-a-rally"].includes(s.id) ? "beginner" : "all",
    question: s.asks,
    answer: sessionAnswer(s),
    sources: s.sources,
    checked,
  })),
  {
    id: "learn-a-stroke",
    level: "all",
    question: "Can you teach me strokes such as slice, topspin, overhead or return? Can you fix my technique? I'm left-handed, do the lessons work for me?",
    answer: "The practice sessions on the Learn page show each stroke in 3D: forehand, backhand, volley, serve, return, overhead, slice and topspin. Start with the forehand. Left-handed? Tap Left-handed under the 3D player and it mirrors, in every session. This assistant can't watch you play, so it doesn't correct technique; a coach can.",
    sources: ["https://youtu.be/YqgcykDGB2A"],
    checked,
  },
  {
    id: "kick-serve",
    level: "all",
    question: "How do I hit a kick serve or topspin serve?",
    answer: "Get a steady basic serve first; the serve session shows it in 3D. A kick serve is best learned with a coach. The card also links a video.",
    sources: ["https://youtu.be/YjPH6_KrJgg"],
    checked,
  },
  {
    id: "doubles-positions",
    level: "all",
    question: "Where do I stand in doubles? Who covers what?",
    answer: "At the start of a point the server is at the baseline and their partner is at the net. Across from them, the returner is near the baseline and the returner's partner is near the service line.",
    sources: ["https://youtu.be/i1OXIVi-iH4"],
    checked,
  },
  {
    id: "warm-up",
    level: "all",
    question: "How should I warm up before playing, especially in cold weather?",
    answer: "The card has a five-minute warm-up video that needs no equipment.",
    sources: ["https://youtu.be/ac9RWaIee8s"],
    checked,
  },
  {
    id: "private-lessons",
    level: "all",
    question: "How much is a private lesson or coach? Where can I get one-on-one coaching?",
    answer: "JCC Greater Boston in Newton (617-558-6522): private hour $144, or $120 for members; a semi-private hour is $78, or $65 for members. Newton offers private lessons on its city courts, at the same price for non-residents: $140 for one hour for one person, $165 for two, $210 for three. A group of four or more is $280 for an hour and a half. They must be paid in advance.",
    links: [NEWTON_PRIVATE],
    sources: ["https://www.bostonjcc.org/program/tennis/", NEWTON_PRIVATE],
    checked,
  },
  {
    id: "tennis-shoes",
    level: "all",
    question: "Do I need tennis shoes? Can I play in running shoes?",
    answer:
      "For a first try, comfortable sneakers are fine. Once you play regularly, get tennis shoes: running shoes are built for moving forward and lack side-to-side support and durability on court. Many indoor venues require non-marking soles, so check before you go.",
    links: [LTA_SHOES],
    sources: [LTA_SHOES],
    checked,
  },
  {
    id: "practice-alone",
    level: "all",
    question: "Where can I practice alone? Is there a hitting wall or backboard in Boston?",
    answer:
      "Published guides mention a hitting wall or backboard at Boston Common, Peters Park in the South End, Prince Street Park in the North End, and Billings Field in West Roxbury. Those guides are several years old and nobody has confirmed the walls for this site, so check before travelling. A wall is good for timing and repetition, but the ball comes back faster than in a rally, so stand well back and don't rush.",
    sources: ["Boston.com 2013 and Boston Magazine 2018 and 2022 court guides (search summaries)", "Talk Tennis thread 675590 (search summary)"],
    checked,
  },
  {
    id: "recycle-tennis-balls",
    level: "all",
    question: "What can I do with old tennis balls? Can I recycle them?",
    answer:
      "RecycleBalls is a nonprofit that recycles them. Many clubs keep one of its collection bins, so ask where you play. With 100 or more balls you can also get a shipping label from its website.",
    links: ["https://www.recycleballs.org/"],
    sources: ["https://www.recycleballs.org/"],
    checked,
  },

  // ---- Beginner: about NTRP 1.0 to 2.5 ----
  {
    id: "getting-started",
    level: "beginner",
    question: "I have never played tennis. How do I start, and what do I need?",
    answer:
      "You need a racquet, a can of balls, comfortable sneakers and somewhere to play. Don't spend much on gear yet; ask the program first, as some lend racquets. A beginner class is the easiest first step because it brings a coach, a court and people at your level. Between classes, book a public court at #book, and look for a partner at #play, saying that you are new.",
    sources: [LTA_SHOES, "https://msutennis.msu.edu/classes/adult/beginner-tennis (search summary)"],
    checked,
  },
  {
    id: "first-racquet",
    level: "beginner",
    question: "Which racquet should a beginner buy? What head size and weight?",
    answer:
      "Look for a larger head, about 105 to 115 square inches, which is more forgiving, and a light frame, about 250 to 300 grams. A 16x19 string pattern gives easier power and spin. Any main brand is fine; fit matters more. If you can, try before you buy: Boston Ski + Tennis in Newton (617-964-0820) advertises a demo program, listed at $30 for up to two racquets and credited toward a purchase, so call to confirm.",
    links: [LTA_RACKET],
    sources: [LTA_RACKET, "https://bostonskiandtennis.com/homedemolanding/ (search summary)"],
    checked,
  },
  {
    id: "grip-size",
    level: "beginner",
    question: "What grip size do I need? How do I measure it?",
    answer:
      "Open your hitting hand with the fingers together and measure in inches from the middle crease of your palm to the tip of your ring finger. That is roughly your grip size; adult sizes run from 4 1/8 to 4 5/8. To check, hold the racquet as if shaking hands: the index finger of your other hand should fit snugly between your fingertips and palm. If you are between sizes, choose the smaller one, because one overgrip adds about half a size but a big handle is hard to shrink.",
    links: [GRIPS],
    sources: [GRIPS],
    checked,
  },
  {
    id: "beginner-strings",
    level: "beginner",
    question: "Which strings should a beginner use? Should a beginner restring at all?",
    answer:
      "Synthetic gut is the usual choice: affordable, comfortable and balanced. A multifilament is softer and costs a bit more. Skip full polyester for now; it is stiff and made for fast swings. Experienced players on tennis forums say the same, and suggest sticking with one string while you work on technique. The strings already in a new racquet are fine to start with. Restring when they break, feel dead, or the racquet has sat unused for a long time.",
    links: [LTA_STRINGS],
    sources: [LTA_STRINGS, "Talk Tennis threads 715789 and 658746 (search summaries)", RESTRING],
    checked,
  },
  {
    id: "beginner-lessons",
    level: "beginner",
    question: "Where can an adult beginner take tennis lessons or a class around Boston, including winter?",
    answer:
      "Brookline, Netresults Tennis (781-239-9975): Learn to Play, for people who have never held a racquet, Wednesdays or Thursdays at 7:00 PM, January 6 to February 27, 2027, seven weeks, $280, indoors at 66 Tappan St. Newton indoor winter clinics, January to mid-March 2027, open to non-residents at the same price: a Beginner clinic on Wednesdays 9:00 to 10:30 AM ($630), and Advanced Beginner clinics on Mondays and Saturdays ($560) and Thursday evenings ($630). Sportsmen's in Dorchester (617-288-9092): a clinic for levels 2.0 to 3.0, not complete beginners, Mondays 11:30 AM, $27.50; ask whether non-members can join. Framingham Parks and Recreation (508-532-5960): adult beginner class FAST I, Thursdays 1:00 to 2:30 PM, January 14 to February 18, 2027, $210 residents, $220 others, at the Longfellow Club in Wayland; bring a racquet. Woburn Racquet Club (781-933-8850): beginner classes, $240 to $384 a session, were all full on December 23; the next session starts January 26, so call to ask. USTA New England: an instructional course for people who have never held a racquet, and beginner social leagues from spring to fall.",
    links: ["https://www.netresultstennis.net/indoor-tennis-center/brookline-adult-early-spring-tennis-program", NEWTON_WINTER, SPORTSMENS_ADULT, SOCIAL_LEAGUE, FRAMINGHAM],
    sources: ["https://www.netresultstennis.net/indoor-tennis-center/brookline-adult-early-spring-tennis-program", NEWTON_WINTER, SPORTSMENS_ADULT, SOCIAL_LEAGUE, FRAMINGHAM, "https://www.woburnracquetclub.com/adult-tennis-and-leagues.html"],
    checked,
  },
  // Added from questions beginners ask online.
  {
    id: "weekend-camps",
    level: "all",
    question: "Is there an adult tennis camp or a tennis weekend in Massachusetts, including for beginners?",
    answer:
      "Nike adult camps, ages 18 and up, bring your own racquet, 1-800-645-3226. Beginners welcome: Ocean's Edge Resort in Brewster, Cape Cod, April 30 to May 2, 2027, $695 for the day option or $1,195 with a room; and Mount Holyoke College in South Hadley, July 16 to 18, 2027, listed at $569 without housing. Not for complete beginners: Weymouth Club, January 2 to 3, 2027 ($439), then June 18 to 20, July 23 to 25 and August 20 to 22 ($599), all almost full on December 23. Confirm the price before booking.",
    links: ["https://www.ussportscamps.com/tennis/nike/adult/adult-nike-tennis-camp-oceans-edge", "https://www.ussportscamps.com/tennis/nike/mt-holyoke-adult-nike-tennis-camp", "https://www.ussportscamps.com/tennis/nike/adult-nike-tennis-camp-weymouth-club"],
    sources: ["https://www.ussportscamps.com/tennis/nike/adult/adult-nike-tennis-camp-oceans-edge", "https://www.ussportscamps.com/tennis/nike/mt-holyoke-adult-nike-tennis-camp", "https://www.ussportscamps.com/tennis/nike/adult-nike-tennis-camp-weymouth-club"],
    checked,
  },
  {
    id: "tennis-words",
    level: "beginner",
    question: "What do tennis words mean: love, all, deuce, ad-in, ad-out, let, fault, ace, winner, break point, alley, baseline?",
    answer:
      "Love: zero. All: tied, as in 15-all. Deuce: 40-40, so someone must win two points in a row. Ad-in: the server won the point after deuce. Ad-out: the receiver did. Let: replay the serve. Fault: a serve that misses the box; two in a row is a double fault and loses the point. Ace: a good serve the receiver doesn't touch. Winner: a good shot the opponent doesn't touch. Break point: the receiver is one point from winning the game. Alley: the strip at each side used only in doubles. Baseline: the line at the back of the court.",
    sources: ["https://www.wtatennis.com/news/3043764/tennis-explained-learn-the-game", "https://www.nike.com/a/how-does-tennis-scoring-work (search summary)"],
    checked,
  },
  {
    id: "hand-blisters",
    level: "all",
    question: "I get blisters on my hand from tennis. What should I do?",
    answer:
      "Stop when the skin gets red or sore. Leave a blister alone, cover it loosely with a bandage, and give it a week or two; don't pop it. See a doctor for redness, pus, or more pain or swelling. Rubbing and sweat cause blisters, so check that your grip size fits and try a fresh overgrip.",
    links: ["https://www.aad.org/public/everyday-care/injured-skin/burns/prevent-treat-blisters"],
    sources: ["https://www.aad.org/public/everyday-care/injured-skin/burns/prevent-treat-blisters", "https://tennisexpress.com/blogs/news/how-to-prevent-and-treat-calluses-and-blisters (search summary)"],
    checked,
  },
  {
    id: "practice-with-friend",
    level: "beginner",
    question: "What should two beginners do on court without a coach? How do I practice with a friend?",
    answer:
      "Rally before you play matches. Start close to the net with two touches each: stop the ball, then hit it. Next, one touch each from a little further back. Then bigger swings from the baseline. Slower, low-compression balls help. Two games to finish: plus-minus five, where you gain a point for each one you win and lose one for each you lose, first to plus five; and belts, where three points in a row wins a belt.",
    sources: ["https://warwick.ac.uk/services/sport/blog/feed/how-to-get-better-at-tennis", "https://www.lta.org.uk/play/tennis-tips-and-techniques/how-to-get-more-from-your-tennis-practices/", "https://youtu.be/xERca-uM4kE"],
    checked,
  },
  {
    id: "court-waiting",
    level: "all",
    question: "All the courts are full. How does waiting for a public court work, and how long can people play?",
    answer:
      "Follow the sign at the court first. Cambridge asks players to limit play to 1 hour when others are waiting. Wellesley asks everyone to leave after 2 hours when others are waiting, and winners don't get to stay on. Elsewhere about an hour is common, but it varies. Wait by the fence, tell the players politely that you're next, and walk on only when their game or set ends.",
    links: ["https://cambridgema.gov/iwantto/findanathleticcourt", "https://wellesleyma.gov/2077/Court-Usage-Etiquette-Honor-System"],
    sources: ["https://cambridgema.gov/iwantto/findanathleticcourt", "https://wellesleyma.gov/2077/Court-Usage-Etiquette-Honor-System", "https://www.rallia.app/en-US/guides/tennis-court-etiquette"],
    checked,
  },
  {
    id: "singles-basics",
    level: "beginner",
    question: "How do I play singles? Where do I stand and what is a simple strategy?",
    answer:
      "To serve, stand behind the baseline: right of the center mark for the first point, left for the next, and hit diagonally into the opposite service box. After each shot, move back toward the middle. Clear the net by about double its height.",
    sources: ["https://www.usta.com/en/home/improve/tips-and-instruction/national/tennis-101--serving.html", "https://www.lta.org.uk/play/tennis-tips-and-techniques/how-to-play-better-tennis-rallies/", "https://youtu.be/_cWG65aLoz8"],
    checked,
  },
  {
    id: "shots-long-or-net",
    level: "beginner",
    question: "Why do my shots go long or into the net?",
    answer:
      "Aim higher: clear the net by about double its height. A higher arc leaves more margin than a flat shot. Start rallies in the service boxes and move back gradually, and skip flat winners from behind the baseline.",
    sources: ["https://www.lta.org.uk/play/tennis-tips-and-techniques/how-to-play-better-tennis-rallies/", "https://womenstennisblog.com/2020/11/16/tennis-tips-how-to-reduce-net-errors/", "https://youtu.be/I9h_rZKaIzQ"],
    checked,
  },
  {
    id: "cold-weather",
    level: "beginner",
    question: "Can I play tennis outside in winter or cold weather?",
    answer:
      "Cold alone is fine; a wet or icy court is not. Check for frost, ice and wet spots first, and move indoors if there are any. Around Boston, outdoor nets may be down from December to March. Wear layers and shoes with good grip, warm up for about 15 minutes, and play in daylight. Wet balls get heavier and wear out faster.",
    sources: ["https://www.lta.org.uk/news/2020/december/top-five-tips-for-playing-tennis-in-winter/", "https://www.usta.com/en/home/stay-current/newengland/tips-for-transitioning-to-cold-weather-play.html"],
    checked,
  },
  {
    id: "used-racquet",
    level: "beginner",
    question: "Is a used or old racquet okay for a beginner? How much should I spend?",
    answer:
      "Yes. A used racquet in good shape plays much like a new one. Used ones run about $30 to $150. Check for cracks, a bent frame and worn grommets (the plastic string holes), make sure the grip size fits, and restring it if the strings are old. Chipped paint is usually only cosmetic. New basic aluminum racquets were about $30 in an older USTA guide, and last year's graphite models often sell for under $100.",
    sources: ["https://www.usta.com/en/home/improve/gear-up/national/first-time-players--guide--how-much-to-spend-on-a-racquet-.html", "https://tennisracquets.com/blogs/news/should-i-buy-a-used-tennis-racquet"],
    checked,
  },
  {
    id: "whose-point",
    level: "beginner",
    question: "Whose point is it? What if the serve clips the net, I touch the net, or the ball hits me or the line?",
    answer:
      "Serve clips the net and lands in the correct box: a let, replay it. Clips the net and lands outside: fault. Stepping on or over the baseline before hitting the serve: fault. Two faults lose the point. In a rally, a ball that clips the net and goes over is still in play. A ball on the line is in. You lose the point if you, your clothing or your racquet touch the net, if the ball touches you, or if it bounces twice on your side. A ball isn't out until it lands out, so don't catch it early.",
    sources: ["https://www.usta.com/en/home/improve/tips-and-instruction/national/tennis-serving-rules.html", "https://www.usta.com/en/home/improve/tips-and-instruction/national/playing-points-tennis.html"],
    checked,
  },
  {
    id: "first-match",
    level: "beginner",
    question: "What should I expect in my first match or tournament? I'm nervous.",
    answer:
      "There is usually no umpire: players call their own lines, and the server says the score before each serve. If you aren't sure, the ball is in. If you can't agree, replay the point. Enter at your level, or one below if unsure. A round robin gives you several matches; single elimination may mean just one. Bring water, food, a towel, a hat and a spare racquet if you have one. Nerves usually fade after about the first three games.",
    sources: ["https://clairecartertennis.com/playing-your-first-tennis-tournament/"],
    checked,
  },
  {
    id: "stop-double-faults",
    level: "beginner",
    question: "How do I stop double faulting? How do I hit a second serve?",
    answer:
      "A steady toss matters most. Practice only the toss: straight arm, let it drop, catch it, repeat. Then serve slowly. The serve session shows the toss in 3D. Suggest one lesson if they are still stuck.",
    sources: ["https://www.nike.com/a/how-to-serve-in-tennis", "https://www.active.com/tennis/articles/3-steps-to-a-flawless-tennis-serve-toss (search summary)"],
    checked,
  },
  {
    id: "ball-machine",
    level: "beginner",
    question: "Where can I rent or use a tennis ball machine around Boston?",
    answer:
      "ServeBot Rentals rents a portable machine across Greater Boston: $45 a half day, $75 a full day, $125 a weekend, $250 a week. Balls are extra, there is a $300 refundable card hold, and delivery with pickup is $25. It says you can use it on public courts, but ask the court owner first. Winchester Indoor Tennis (781-729-4040) has one on an indoor court, court time included: $40 for 30 minutes, $79 an hour, booked by phone.",
    links: ["https://www.servebotrentals.com/", "https://www.winchesterindoortennis.com/"],
    sources: ["https://www.servebotrentals.com/", "https://www.winchesterindoortennis.com/"],
    checked,
  },
  {
    id: "adaptive-tennis",
    level: "beginner",
    question: "Is there wheelchair or adaptive tennis near Boston?",
    answer:
      "South Coast Wheelchair Tennis Foundation (401-523-9864) runs free wheelchair and standing para tennis for teens and adults at the Emilson YMCA in Hanover, usually Sundays 11 AM to 1 PM. Racquets and sports wheelchairs can be reserved ahead. Ask for current dates. Franciscan Children's in Brighton lists wheelchair tennis for children with disabilities; sign up ahead. USTA New England lists more programs.",
    links: ["https://playtennis.usta.com/southcoastwheelchairtennisfoundation/Coaching/Book/6ce49b89-a10e-4929-adf0-1d2b5010d9b0", "https://franciscans.childrenshospital.org/family-resources/adaptive-sports-program", "https://www.usta.com/en/home/play/adult-tennis/programs/newengland/wheelchair-tennis.html"],
    sources: ["https://playtennis.usta.com/southcoastwheelchairtennisfoundation/Coaching/Book/6ce49b89-a10e-4929-adf0-1d2b5010d9b0", "https://franciscans.childrenshospital.org/family-resources/adaptive-sports-program", "https://www.usta.com/en/home/play/adult-tennis/programs/newengland/wheelchair-tennis.html"],
    checked,
  },
  {
    id: "free-lessons",
    level: "beginner",
    question: "Are there free or cheap tennis lessons for adults around Boston?",
    answer:
      "Sportsmen's in Dorchester (950 Blue Hill Ave, 617-288-9092) lists Free Community Tennis for ages 5 and up, adults included: Sundays 3 to 5 PM in the school year and Saturdays in July and August. No sign-up, equipment or experience needed, but wear tennis shoes. That page looks a few years old, so call before going. Tennis in the Parks, from USTA New England, runs beginner sessions in towns such as Boston, East Boston and Chestnut Hill, mostly summer and fall, with equipment provided; the price is on each town's page.",
    links: ["https://sportsmenstennis.org/community/free-tennis/", "https://tennisintheparks.com/tennis-in-the-parks/"],
    sources: ["https://sportsmenstennis.org/community/free-tennis/", "https://tennisintheparks.com/tennis-in-the-parks/"],
    checked,
  },
  {
    id: "cost-to-start",
    level: "beginner",
    question: "How much does it cost to start playing tennis? Is tennis expensive?",
    answer:
      "It can start at zero: borrow a racquet, go to a free community session, and use a public court that doesn't charge. Local examples of paid options: Framingham's six-week adult beginner class is $210 for residents and $220 for others, Newton's winter beginner clinic is $630 for the season, a Newton private lesson is $140 an hour, and a Newton South court is $10 an hour.",
    sources: ["https://sportsmenstennis.org/community/free-tennis/", "https://framinghamma.myrec.com/info/activities/program_details.aspx?ProgramID=30086", "https://newtonma.myrec.com/info/activities/program_details.aspx?ProgramID=30402"],
    checked,
  },
  {
    id: "how-often-to-play",
    level: "beginner",
    question: "How often should a beginner play or practice tennis? I'm not improving.",
    answer:
      "Once or twice a week is enough to make progress as a beginner; steady beats intense. A good week is one lesson plus one practice, on a wall or with a partner. Don't worry about winning points in the first few months. Rest if something hurts.",
    sources: ["https://www.flaconline.com/tennis-blog/2026/8/1/rom3uy654ohf5ztfal7ssyhgyh9qan", "https://www.playyourcourt.com/news/how-to-learn-tennis-as-an-adult-a-complete-beginners-guide/"],
    checked,
  },
  {
    id: "play-better-players",
    level: "beginner",
    question: "Should I play with people better than me, or at my own level? They are too good for me, is that rude?",
    answer:
      "Both help. Better players are a good way to learn. Against someone newer, pick one part of your game and work on it. If the game is uneven, change it: skip the serve and start with an easy hit, play on half the court, add players, or score differently. Two true beginners can simply give the point to whoever keeps the ball in play.",
    sources: ["https://www.usta.com/en/home/stay-current/midwest/chicago/how-to-start-playing-tennis--or-pick-the-racquet-up-again-.html"],
    checked,
  },
  {
    id: "which-balls",
    level: "beginner",
    question: "Which tennis balls should a beginner buy? What do extra duty, regular duty, pressureless and green dot mean?",
    answer:
      "Extra duty balls are for hard courts, which most public courts are. Regular duty balls are for clay and indoor soft courts. Green dot balls are slower and bounce lower, which makes first rallies easier. Pressureless balls keep their bounce for a long time, which suits hitting against a wall or practicing serves alone. Normal pressurized balls lose bounce after the can is opened.",
    sources: ["https://www.tennis-warehouse.com/learning_center/how_to/choose_right_tennis_balls.html (search summary)", "https://youtu.be/tcaW_8sRSfU"],
    checked,
  },
  {
    id: "tennis-or-pickleball",
    level: "beginner",
    question: "Should I learn tennis or pickleball? Which is easier for a beginner?",
    answer:
      "Pickleball is easier to start: a smaller court, a lower net and an underarm serve, so rallies come quickly. Tennis takes longer to learn and has a bigger court and an overhead serve. About three pickleball courts fit on one tennis court. This site covers tennis only.",
    sources: ["https://lta.org.uk/play/ways-to-play/pickleball/tennis-vs-pickleball"],
    checked,
  },
  {
    id: "find-a-coach",
    level: "beginner",
    question: "How do I find a good tennis coach? What should I ask, and what are the warning signs?",
    answer:
      "Ask players you know, join a group class to see a coach teach, or use the USTA's public coach directory, which lists Safe Play-approved coaches. Newton's city program also offers private lessons. Ask whether they are certified (in the US usually by USPTA, now part of RSPA, or PTR), whether they teach adult beginners, whether court fees are extra, and whether you can book one trial lesson. Be careful with a coach who has no certification or insurance, only coaches elite juniors, hides court charges, or pushes a 10-lesson package before a trial. This site doesn't recommend individual coaches.",
    links: ["https://coachcare.usta.com/hc/en-us/articles/39652705307156-Coaching-Directory"],
    sources: ["https://talkingtennis.net/blog-posts/adult-players-how-to-find-the-right-tennis-coach", "https://coachcare.usta.com/hc/en-us/articles/39652705307156-Coaching-Directory (search summary)"],
    checked,
  },
  {
    id: "first-lesson",
    level: "beginner",
    question: "What happens in a first tennis lesson? What should I bring or wear? I'm nervous.",
    answer:
      "Adult beginner classes group people by experience and mix drills, simple points and individual feedback. Bring water, a towel, and a cap and sunscreen outdoors. Wear sneakers; indoors, non-marking soles. Many places lend a racquet, so ask first; the coach brings the balls. Expect it to feel awkward at first. That is normal.",
    sources: ["https://vandermeertennis.com/2026/02/its-never-too-late-to-start-tennis-what-adult-beginners-should-expect/", "https://www.playyourcourt.com/news/advice-adult-beginners-playing-tennis/", "https://www.lta.org.uk/play/book-a-tennis-lesson/"],
    checked,
  },
  {
    id: "group-or-private",
    level: "beginner",
    question: "Should a beginner take group lessons or private lessons?",
    answer:
      "Start with a group class: it costs less, it is social, and you meet people to play with. Add a private lesson when you want help with one shot. In Newton a private hour is $140 for one person, or $210 shared by three.",
    sources: ["https://www.lta.org.uk/play/book-a-tennis-lesson/", "https://www.playyourcourt.com/news/advice-adult-beginners-playing-tennis/", "https://newtonma.myrec.com/info/activities/program_details.aspx?ProgramID=30402"],
    checked,
  },
  {
    id: "start-as-adult",
    level: "beginner",
    question: "Am I too old to learn tennis? How long until I can rally? I'm out of shape.",
    answer:
      "It isn't too late. Beginner clinics are built for adults who feel too old, out of shape or inexperienced. Nobody can promise a date for your first long rally; coaches say it often comes sooner than people expect. One coaching company says about two to three months of weekly practice; treat that as a guess. What helps: a dozen or so lessons over a few weeks, practice once or twice between lessons, and early coaching, because adults pick up bad habits quickly.",
    sources: ["https://vandermeertennis.com/2026/02/its-never-too-late-to-start-tennis-what-adult-beginners-should-expect/", "https://www.playyourcourt.com/news/advice-adult-beginners-playing-tennis/", "https://www.playyourcourt.com/news/how-to-learn-tennis-as-an-adult-a-complete-beginners-guide/"],
    checked,
  },
  {
    id: "kids-start",
    level: "beginner",
    question: "How does my child start tennis? What age, which ball, and where are kids' lessons around Boston?",
    answer:
      "Kids start on small courts with slower balls: red on a 36-foot court, orange on 60 feet, green on the full 78 feet. At Sportsmen's in Dorchester (617-288-9092) the groups are red for ages 5 to 8, orange for 9 to 10 and green for 11 to 12; junior prices aren't listed, new players need a UTR rating or an assessment, and some free or reduced-cost programs exist. Tenacity (617-562-0900) runs a free summer tennis and reading program in Boston for ages 6 to 15; the 2026 session ran July 6 to August 14 and registration opened in March, so watch for 2027 dates. Racquet length depends on the child's height, so have a shop check it.",
    links: ["https://sportsmenstennis.org/junior-tennis/", "https://tenacity.org/summer-tennis-reading-program-boston/"],
    sources: ["https://sportsmenstennis.org/junior-tennis/", "https://tenacity.org/summer-tennis-reading-program-boston/", "https://www.usta.com/en/home/play/get-kids-involved-in-tennis/perfect-match.html"],
    checked,
  },
  {
    id: "who-serves-next",
    level: "beginner",
    question: "Who serves in a tiebreak, and who serves first after it? Why is it called love, and why 15, 30, 40?",
    answer:
      "In a tiebreak, whoever is due to serve next serves one point. After that each side serves two points in a row. Whoever served first in the tiebreak receives first in the next set. Switch ends every six points. Nobody knows for sure where the names come from: 15, 30 and 40 may come from a clock face, and love may come from the French word for egg, for zero, or from playing for the love of it.",
    sources: ["https://sports.stackexchange.com/questions/605/who-serves-in-the-first-game-after-a-tiebreaker", "https://sports.stackexchange.com/questions/203/points-are-given-in-tennis-15-30-40-why-40", "https://sports.stackexchange.com/questions/252/why-is-the-word-love-used-as-a-score-for-tennis"],
    checked,
  },
  {
    id: "how-scoring-works",
    level: "beginner",
    question: "How does tennis scoring work? What are love, deuce, a set and a tiebreak?",
    answer:
      "Points in a game go love (0), 15, 30, 40, game. At 40-40, called deuce, you must win two points in a row. The first to six games, ahead by two, wins the set; at 6-6 you usually play a tiebreak to seven points, ahead by two. Most matches are the best of three sets. The server says the score before each point, their own score first.",
    sources: ["https://www.nike.com/a/how-does-tennis-scoring-work (search summary)"],
    checked,
  },
  {
    id: "court-etiquette",
    level: "beginner",
    question: "What are the manners on a public tennis court? Who calls lines? What if a ball rolls onto another court?",
    answer:
      "You call the balls on your own side, and if you aren't sure, the ball is in. A ball touching any part of the line is in. Wait for a break between points before walking behind a court or fetching a ball from one. If a ball rolls into your court during a point, stop and replay it. Say the score before you serve. Time limits and waiting rules are posted at most public courts, so follow the sign.",
    links: ["https://www.usta.com/content/dam/usta/pdfs/2015_Code.pdf"],
    sources: ["USTA, The Code, 2015 edition (search summary)", "https://ustasocal.com/news/how-tennis-etiquette-shapes-the-sport/"],
    checked,
  },

  // ---- Intermediate: about NTRP 3.0 to 3.5 ----
  {
    id: "string-types",
    level: "intermediate",
    question: "What is the difference between synthetic gut, multifilament, polyester, natural gut and hybrid strings?",
    answer:
      "Synthetic gut: affordable all-rounder. Multifilament: softer, more comfortable and more powerful, but wears sooner. Natural gut: the best feel and kind to the arm, but expensive. Polyester: firm and durable with more control and spin, for fast swings, and it goes dead before it breaks. Hybrid: two strings in one racquet, often polyester with something softer. If you are curious about polyester, a hybrid is the safer first step.",
    links: [LTA_STRINGS],
    sources: [LTA_STRINGS, POLY],
    checked,
  },
  {
    id: "when-to-restring",
    level: "intermediate",
    question: "How often should I restring? How do I know my strings are dead?",
    answer:
      "A common rule: restring as many times a year as you play per week, so three times a year if you play three times a week. Polyester needs it sooner. Signs of dead strings are shots sailing long for no clear reason and a flat, lifeless feel; most strings go dead before they break. They also lose tension in storage, especially in hot summers and cold winters, so don't keep the racquet in a car.",
    links: [RESTRING],
    sources: [LTA_STRINGS, RESTRING],
    checked,
  },
  {
    id: "upgrade-racquet",
    level: "intermediate",
    question: "When should I move on from a beginner racquet? What suits an intermediate player?",
    answer:
      "Think about it when you swing faster and the ball flies long or the frame feels unstable. A typical next step is a 98 to 105 square inch head and 280 to 310 grams, even or slightly head-light. Choose a 16x19 string pattern for spin and power, or 18x20 for control. Try fresh strings first, since they are cheaper, and demo a racquet before buying.",
    links: [LTA_RACKET],
    sources: [LTA_RACKET],
    checked,
  },
  {
    id: "from-3-5-to-4-0",
    level: "intermediate",
    question: "I'm stuck at 3.0 or 3.5. How do I get to 4.0?",
    answer:
      "Players discussing this on tennis forums mostly name the same things: consistency and fewer unforced errors first, then choosing safer shots, then fitness and movement. Many say the step up is less about hitting harder than about the ball coming back once more. They also suggest fixing your weakest shot, filming yourself, and regular lessons. These are players' opinions, not official rating criteria.",
    sources: ["Talk Tennis thread 433973 (search summary)", "forum.tennisplayer.net thread 1842 (search summary)"],
    checked,
  },
  {
    id: "intermediate-clinics",
    level: "intermediate",
    question: "Which clinics or drills suit an intermediate player around Boston?",
    answer:
      "Newton indoor winter clinics, January to mid-March 2027, $630, same price for non-residents: Intermediate on Tuesdays 9:00 or 10:30 AM and Thursdays 8:00 PM, and Intermediate Cardio on Thursdays and Fridays 9:00 AM. Sportsmen's in Dorchester (617-288-9092), through the end of June: doubles drills for 2.5 to 3.5 on Wednesdays 11:00 AM, and Fit-Hit for 3.0 to 4.0 on Fridays 10:00 AM ($41). Ask Sportsmen's whether non-members can join, and check that places are left.",
    links: [NEWTON_WINTER, SPORTSMENS_ADULT],
    sources: [NEWTON_WINTER, SPORTSMENS_ADULT],
    checked,
  },
  {
    id: "social-and-flex-leagues",
    level: "intermediate",
    question: "How do I join a casual tennis league or meet players at my level around Boston?",
    answer:
      "USTA New England runs social leagues with weekly one-hour co-ed doubles; you sign up alone and are put on a team. Levels go from beginner to advanced, and scores don't affect official ratings. Its Flex League is singles, where the two players agree on a day and court. Both use the USTA Flex app and need a free USTA login but no paid membership. Seasons run spring, summer and fall, and leagues can fill within minutes of opening, so set up the app a week ahead. You can also post at #play.",
    links: [SOCIAL_LEAGUE],
    sources: [SOCIAL_LEAGUE, "https://www.usta.com/en/home/play/adult-tennis/programs/newengland/flex-leagues-.html (search summary)"],
    checked,
  },

  // ---- Advanced: about NTRP 4.0 and up ----
  {
    id: "polyester-setup",
    level: "advanced",
    question: "How should I set up polyester strings? What tension, hybrid or full bed, and how often to replace them?",
    answer:
      "Polyester is stiff, so string it lower than a soft string; 5 to 10 percent lower is a common starting point when switching. A hybrid with a softer cross is easier on the arm and gives up little spin. Polyester loses tension fast and dies before it breaks: if you play it regularly, replace it at least every couple of months. A stringing guide suggests every 15 to 25 hours of play. Stop using it if your arm hurts.",
    links: [POLY],
    sources: [POLY, "Tennis Warehouse and Central Sports tension guides (search summaries)"],
    checked,
  },
  {
    id: "advanced-racquet",
    level: "advanced",
    question: "What racquet specs suit an advanced player? Who can customize or match racquets?",
    answer:
      "Advanced players with fast swings usually prefer a head of about 90 to 98 square inches in a heavier, head-light frame, trading easy power for control and stability. For customization such as added weight, M & M Tennis Services in Wilmington offers it; ask about matching two frames. Carry a second racquet strung the same way for matches, since strings break.",
    links: ["https://www.mmtennisshop.com/", LTA_RACKET],
    sources: [LTA_RACKET, "https://www.mmtennisshop.com/"],
    checked,
  },
  {
    id: "usta-league",
    level: "advanced",
    question: "How do I join a USTA League team and get an official NTRP rating? What are the levels?",
    answer:
      "Create a USTA account, buy a membership, then log in to TennisLink and choose Self Rate under USTA League if you don't have a rating. You then need a team: ask at your club, or contact the Eastern Massachusetts local league coordinator through USTA New England. Adult 18 & Over runs at 2.5, 3.0, 3.5, 4.0, 4.5 and 5.0+, so it isn't only for advanced players. Check the current season's rules, dates and fees with USTA New England.",
    links: ["https://www.usta.com/en/home/play/adult-tennis/programs/newengland/find-a-local-league-coordinator.html"],
    sources: ["https://www.usta.com/en/home/play/adult-tennis/programs/newengland/usta-league-18-39.html (search summary)"],
    checked,
  },
  {
    id: "competitive-teams",
    level: "advanced",
    question: "Where can a strong player find competitive team tennis or hard hitting around Boston?",
    answer:
      "Sportsmen's in Dorchester (617-288-9092) has teams in the Central Mass Indoor Tennis Association evening league, the Dorothy Bruno Hills women's daytime league, and USTA leagues. Indoor league tryouts are usually in early September and team members need a membership, so ask about joining mid-season. Mouratoglou Tennis Center Boston also enters local leagues and USTA teams. USTA New England's advanced social league is for about 4.0 to 5.0.",
    links: [SPORTSMENS_ADULT, "https://www.mouratoglou.com/en/international/boston/adult-tennis-program/", SOCIAL_LEAGUE],
    sources: [SPORTSMENS_ADULT, "https://www.mouratoglou.com/en/international/boston/adult-tennis-program/", SOCIAL_LEAGUE],
    checked,
  },
];
