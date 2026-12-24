import type { Bilingual } from "./courtResources";
import { SESSIONS } from "./sessions";
import type { Dated } from "./current";
import { KNOWLEDGE } from "./knowledge";
import { GUIDES } from "./tennisGuides";

// The longer version of a topic, for its own page at /learn/<id>. Add one only
// when a card isn't enough. Keep it easy to scan: a question as the heading,
// then a few one-sentence answers. Every fact must also be in the guide's
// `answer` or `sources` (tennisGuides.ts).

export type PageSection = { heading: Bilingual; lines: (Bilingual & Dated)[] };

const b = (en: string, zh: string): Bilingual => ({ en, zh });

export const GUIDE_PAGES: Record<string, PageSection[]> = {
  "whose-point": [
    {
      heading: b("On the serve", "發球時"),
      lines: [
        b("Clips the net, lands in the right box: replay it.", "擦網但落在正確發球區：重發。"),
        b("Clips the net, lands outside: fault.", "擦網且落在區外：失誤。"),
        b("Step on the baseline before you hit: fault.", "擊球前踩到底線：失誤。"),
        b("Two faults: you lose the point.", "連續兩次失誤：失分。"),
      ],
    },
    {
      heading: b("In a rally", "對打時"),
      lines: [
        b("Ball clips the net and goes over: play on.", "球擦網過去：繼續打。"),
        b("Ball on the line: in.", "球壓線：界內。"),
        b("Ball isn't out until it lands. Don't catch it early.", "球落地前都不算出界，別提早接住。"),
      ],
    },
    {
      heading: b("You lose the point if", "這些情況失分"),
      lines: [b("You or your racquet touch the net.", "身體或球拍碰到球網。"), b("The ball touches you or your clothes.", "球碰到你或衣服。"), b("It bounces twice on your side.", "球在你這邊彈兩下。")],
    },
  ],
  "first-match": [
    {
      heading: b("How do I choose an event?", "怎麼選比賽？"),
      lines: [b("Pick a round robin. You get several matches.", "選循環賽，可以打好幾場。"), b("Enter at your level, or one below if unsure.", "報名符合程度的組別，不確定就低一級。")],
    },
    {
      heading: b("What do I bring?", "要帶什麼？"),
      lines: [b("Water, food, a towel and a hat.", "水、食物、毛巾和帽子。"), b("A spare racquet, if you have one.", "有的話多帶一支球拍。")],
    },
    {
      heading: b("What if we disagree?", "意見不同怎麼辦？"),
      lines: [b("There's usually no umpire. You call your side, they call theirs.", "通常沒有裁判，各自判自己這邊。"), b("Can't agree? Replay the point.", "無法達成共識就重打這一分。")],
    },
  ],
  "ball-machine": [
    {
      heading: b("Rent and take it to a court", "租借帶去球場"),
      lines: [b("ServeBot: $125 a weekend, $250 a week.", "ServeBot：週末 $125，一週 $250。"), b("Delivery and pickup add $25. Expect a $300 refundable hold.", "送取加 $25，另有 $300 可退押金。")],
    },
    { heading: b("Use one indoors", "在室內使用"), lines: [b("Winchester: call 781-729-4040 to book. No membership fee.", "Winchester：請致電 781-729-4040 預約，免會員費。")] },
  ],
  "beginner-lessons": [
    {
      heading: b("Which class fits me?", "我適合哪個課程？"),
      lines: [
        { ...b("Never held a racquet: Netresults in Brookline.", "從沒拿過球拍：Brookline 的 Netresults。"), until: "2027-02-27" },
        { ...b("Weekday afternoons: Framingham's class in Wayland.", "平日下午：Framingham 在 Wayland 的課。"), until: "2027-02-18" },
        b("Played a little: Newton's advanced beginner clinics, or Sportsmen's.", "打過一點：Newton 進階初學班，或 Sportsmen's。"),
        b("Want it free: see Free tennis lessons.", "想要免費：請看「免費網球課」。"),
      ],
    },
    {
      heading: b("What if a class is full?", "額滿怎麼辦？"),
      lines: [
        b("Call and ask for the waitlist.", "打電話詢問候補。"),
        { ...b("Woburn's next session starts January 26. Call 781-933-8850.", "Woburn 下一期 1 月 26 日開始，請致電 781-933-8850。"), until: "2027-02-02" },
      ],
    },
  ],
  "practice-with-friend": [
    {
      heading: b("Game: plus-minus five", "遊戲：正負五分"),
      lines: [b("Win a point: plus one. Lose a point: minus one.", "贏一球加一分，輸一球減一分。"), b("First to plus five wins.", "先到正五分者勝。")],
    },
    {
      heading: b("Game: belts", "遊戲：腰帶賽"),
      lines: [b("Take turns serving two points each.", "兩人輪流各發兩分。"), b("Win three in a row to earn a belt. Most belts wins.", "連贏三分得一條腰帶，最多者勝。")],
    },
    {
      heading: b("Make it easier", "讓它更簡單"),
      lines: [b("Use slower balls, like green dot.", "用較慢的球，例如綠點球。"), b("Rally first. Save matches for later.", "先練來回球，比賽之後再說。")],
    },
  ],
  "tennis-words": [
    {
      heading: b("Keeping score", "計分"),
      lines: [b("Love: zero. All: tied, as in 15-all.", "Love：零分。All：平手，例如 15-all。"), b("Deuce: 40–40. Win two in a row.", "Deuce：40 平，要連贏兩分。"), b("Ad-in: server leads. Ad-out: receiver leads.", "Ad-in：發球方領先。Ad-out：接發方領先。"), b("Break point: the receiver can win the game.", "Break point：接發方差一分就拿下這局。")],
    },
    {
      heading: b("Serving", "發球"),
      lines: [b("Fault: the serve misses the box.", "Fault：發球沒進發球區。"), b("Double fault: two in a row. Point lost.", "Double fault：連續兩次失誤，失分。"), b("Let: replay the serve.", "Let：重新發球。")],
    },
    {
      heading: b("On the court", "場上"),
      lines: [b("Baseline: the line at the back.", "Baseline：最後面的底線。"), b("Winner: a good shot nobody touches.", "Winner：對手碰不到的致勝球。")],
    },
  ],
  "free-lessons": [
    {
      heading: b("Who can come?", "誰可以參加？"),
      lines: [b("Sportsmen's: anyone 5 and up, adults too. Groups go by ability.", "Sportsmen's：5 歲以上，成人也可以，依程度分組。"), b("Tennis in the Parks: kids and adults with no experience.", "Tennis in the Parks：零經驗的孩子與成人。")],
    },
    {
      heading: b("What do I need?", "需要準備什麼？"),
      lines: [b("Tennis shoes. They lend the rest.", "網球鞋，其他都有提供。"), b("For Tennis in the Parks, a free USTA account.", "Tennis in the Parks 需註冊免費 USTA 帳號。")],
    },
    {
      heading: b("Is it still running?", "現在還有嗎？"),
      lines: [b("The Sportsmen's page is a few years old. Call 617-288-9092 before you go.", "Sportsmen's 的網頁已有幾年，出發前請先致電 617-288-9092。"), b("Tennis in the Parks listed Boston sessions for fall 2026.", "Tennis in the Parks 列有 2026 年秋季的波士頓課程。")],
    },
  ],
  "cost-to-start": [
    {
      heading: b("What's free?", "哪些免費？"),
      lines: [b("Sunday community tennis in Dorchester.", "Dorchester 週日社區網球。"), b("State-run DCR courts, usually.", "州立 DCR 球場多為免費。"), b("A borrowed racquet for your first class. Ask first.", "第一堂課借球拍，請先詢問。")],
    },
    {
      heading: b("What do lessons cost?", "上課要多少錢？"),
      lines: [b("Framingham: $210 for six weeks, $220 for non-residents.", "Framingham：六週 $210，非居民 $220。"), b("Newton: $630 for the winter season.", "Newton：整個冬季 $630。"), b("Private in Newton: $140 an hour.", "Newton 私人課：每小時 $140。")],
    },
    { heading: b("And courts?", "場地呢？"), lines: [b("Newton South is $10 an hour. Indoor courts here run from about $47.", "Newton South 每小時 $10；室內球場約 $47 起。")] },
  ],
  "find-a-coach": [
    {
      heading: b("Where do I look?", "去哪裡找？"),
      lines: [
        b("Ask people you play with who they take lessons from.", "問球友跟誰上課。"),
        b("Join a group class. You see how a coach teaches before paying for private time.", "先上團體課，看看教練怎麼教，再決定要不要上私人課。"),
        b("Search the USTA directory, which lists Safe Play-approved coaches.", "查 USTA 教練名錄，列有通過 Safe Play 的教練。"),
      ],
    },
    {
      heading: b("What do I ask?", "要問什麼？"),
      lines: [
        b("Are you certified by USPTA (now part of RSPA) or PTR?", "有 USPTA（現屬 RSPA）或 PTR 證照嗎？"),
        b("Do you teach adult beginners?", "有教成人初學者嗎？"),
        b("Is the court fee included?", "費用包含場地費嗎？"),
        b("Can I book one lesson first?", "可以先上一堂嗎？"),
      ],
    },
    {
      heading: b("When should I walk away?", "什麼情況要小心？"),
      lines: [
        b("No certification or insurance.", "沒有證照或保險。"),
        b("Pushes a 10-lesson package before a trial.", "還沒試上就推銷十堂課。"),
        b("Only coaches elite juniors.", "只教過菁英青少年選手。"),
      ],
    },
  ],
  "first-lesson": [
    {
      heading: b("What will we do?", "會做什麼？"),
      lines: [
        b("You're grouped with people at your level.", "會依程度分組。"),
        b("You hit a lot of balls, then play simple points.", "先大量擊球，再打簡單的對抗。"),
        b("The coach gives you tips one by one.", "教練會個別指導。"),
      ],
    },
    {
      heading: b("What do I bring?", "要帶什麼？"),
      lines: [
        b("Water and a towel. Outdoors, add a cap and sunscreen.", "水和毛巾；戶外加帽子與防曬。"),
        b("Sneakers. Indoors, soles that don't leave marks.", "運動鞋；室內請穿不留痕鞋底。"),
        b("A racquet, if they don't lend one. Ask before you buy.", "若不提供借用才需自備球拍，先問再買。"),
      ],
    },
    {
      heading: b("What if I'm terrible?", "打得很差怎麼辦？"),
      lines: [b("Everyone in the class is new too.", "班上每個人都是新手。"), b("Awkward drills are part of it. Give it a few lessons.", "一開始不順很正常，多給自己幾堂課。")],
    },
  ],
  "group-or-private": [
    {
      heading: b("Why start with a group?", "為什麼先上團體課？"),
      lines: [b("It costs less.", "比較便宜。"), b("You meet people to play with.", "能認識球友。"), b("You find out if you like the coach.", "可以看看喜不喜歡這位教練。")],
    },
    {
      heading: b("When is private worth it?", "什麼時候適合私人課？"),
      lines: [b("One shot keeps going wrong.", "某一球一直打不好。"), b("You have a set goal, such as joining a league.", "有明確目標，例如參加聯賽。")],
    },
    {
      heading: b("How do I pay less?", "怎麼省錢？"),
      lines: [b("Share the hour. In Newton it's $140 alone, or $210 for three: $70 each.", "找人一起上：Newton 單人 $140，三人 $210，每人 $70。")],
    },
  ],
  "start-as-adult": [
    {
      heading: b("Am I too old or out of shape?", "年紀太大或體力不好？"),
      lines: [b("Beginner clinics expect both worries.", "初學班常遇到這兩種擔心。"), b("Start with one class a week and see how you feel.", "先每週一堂，看看身體感覺。")],
    },
    {
      heading: b("How long until I can rally?", "多久能來回對打？"),
      lines: [b("Nobody can promise a date. Coaches say it often comes sooner than you expect.", "沒有人能保證時間，但教練說常比想像中快。"), b("One coaching company says two to three months of weekly practice. Treat it as a guess.", "有教練公司說每週練習約兩到三個月，僅供參考。"), b("A dozen or so lessons over a few weeks is a good first goal.", "幾週內上十來堂課，是不錯的第一個目標。")],
    },
    {
      heading: b("What speeds it up?", "怎麼進步更快？"),
      lines: [b("Practice once or twice between lessons.", "兩堂課之間練一到兩次。"), b("Get a coach early, before bad habits stick.", "早點找教練，避免養成壞習慣。")],
    },
  ],
  "kids-start": [
    {
      heading: b("Which ball and court?", "用哪種球和場地？"),
      lines: [
        b("Red: ages 5–8, a 36-foot court. The ball is soft and bounces low.", "紅球：5–8 歲，36 英尺場地，球軟、彈跳低。"),
        b("Orange: ages 9–10, a 60-foot court.", "橘球：9–10 歲，60 英尺場地。"),
        b("Green: ages 11–12, the full 78-foot court.", "綠球：11–12 歲，78 英尺標準場地。"),
      ],
    },
    {
      heading: b("Where can they play?", "哪裡可以學？"),
      lines: [
        b("Sportsmen's: groups by age. New players need a rating or a short assessment.", "Sportsmen's：依年齡分組，新生需有評分或先做程度評估。"),
        b("Tenacity: free in summer. Sign-up opened in March for 2026, so check early.", "Tenacity：暑期免費；2026 年為三月開放報名，請提早查詢。"),
      ],
    },
    { heading: b("What about a racquet?", "球拍怎麼選？"), lines: [b("Length depends on height, not age. Have a shop check it.", "長度看身高而非年齡，請店家協助。")] },
  ],
  "who-serves-next": [
    {
      heading: b("How does the order go?", "順序是什麼？"),
      lines: [
        b("Player A, next in line to serve, serves point 1.", "輪到發球的 A 發第 1 分。"),
        b("B serves points 2 and 3. A serves 4 and 5. Keep swapping.", "B 發第 2、3 分，A 發第 4、5 分，依此輪流。"),
        b("Change ends every six points.", "每 6 分換邊。"),
      ],
    },
    {
      heading: b("Why “love”? Why 15, 30, 40?", "為什麼叫 love？為什麼是 15、30、40？"),
      lines: [
        b("Nobody knows for sure.", "沒有定論。"),
        b("The numbers may come from a clock face.", "數字可能來自時鐘刻度。"),
        b("“Love” may come from the French for egg, which looks like a zero.", "love 可能來自法文的「蛋」，形狀像 0。"),
      ],
    },
  ],
};

/** Topics with a page: every tennis guide, plus two answers visitors need. */
const EXTRA = ["ntrp-ratings", "winter-play"];
export const LEARN_TOPICS: { id: string; checked?: string }[] = [
  ...GUIDES,
  ...KNOWLEDGE.filter((k) => EXTRA.includes(k.id)),
];

/** How /learn is laid out. Every topic belongs to exactly one group. */
export const LEARN_GROUPS: { title: Bilingual; ids: string[]; sessions?: true }[] = [
  { title: b("Start here", "從這裡開始"), ids: ["getting-started", "free-lessons", "first-lesson", "cost-to-start", "start-as-adult", "how-often-to-play", "play-better-players", "kids-start", "adaptive-tennis", "tennis-or-pickleball"] },
  { title: b("Lessons and coaches", "課程與教練"), ids: ["beginner-lessons", "find-a-coach", "group-or-private", "private-lessons", "intermediate-clinics", "weekend-camps"] },
  { title: b("Practice sessions", "練習單元"), ids: SESSIONS.map((s) => s.id), sessions: true },
  { title: b("More practice", "更多練習"), ids: ["learn-a-stroke", "stop-double-faults", "kick-serve", "shots-long-or-net", "practice-with-friend", "practice-alone", "ball-machine", "cold-weather"] },
  { title: b("Rules and levels", "規則與程度"), ids: ["how-scoring-works", "tennis-words", "whose-point", "who-serves-next", "court-etiquette", "court-waiting", "singles-basics", "doubles-positions", "ntrp-ratings"] },
  { title: b("Racquet and gear", "球拍與裝備"), ids: ["first-racquet", "used-racquet", "grip-size", "tennis-shoes", "which-balls", "wrap-an-overgrip", "overgrip-or-replacement-grip", "upgrade-racquet", "advanced-racquet", "recycle-tennis-balls"] },
  { title: b("Strings", "球線"), ids: ["where-to-restring", "beginner-strings", "string-types", "what-to-tell-the-stringer", "when-to-restring", "polyester-setup"] },
  { title: b("Play more", "更上一層"), ids: ["first-match", "social-and-flex-leagues", "usta-league", "from-3-5-to-4-0", "competitive-teams", "winter-play", "warm-up", "arm-or-elbow-pain", "hand-blisters"] },
];
