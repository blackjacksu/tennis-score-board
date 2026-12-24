import type { Bilingual } from "./courtResources";
import type { Dated } from "./current";
import { SESSIONS } from "./sessions";

// What a visitor sees for each guide: one picture, a few short points, one
// thing to tap. Keep it that way. People don't read chat boxes, so a point is
// about eight words, and anything longer belongs in the guide's `answer`
// (tennisGuides.ts), which only the assistant reads.

/** Drawings in components/GuideArt.tsx. */
export type ArtName =
  | "overgrip" | "gripSize" | "racquetBig" | "racquetMid" | "racquetSmall"
  | "strings" | "tension" | "restring" | "scoring" | "line" | "levels" | "doubles" | "stringer" | "lesson" | "coach" | "groupPrivate" | "kidsBalls" | "tiebreak"
  | "bring" | "anyAge" | "recycle" | "winter"
  | "free" | "cost" | "week" | "ballTypes" | "courtSizes" | "privateOne"
  | "whosePoint" | "match" | "machine" | "wheelchair" | "netArc" | "cold" | "usedRacquet" | "waiting" | "words" | "camp";

export type Place = { name: string; town: string; price?: Bilingual; phone?: string; url?: string; when?: Bilingual } & Dated;
/** YouTube video ids. `zh` is used for Chinese readers when there is one. */
export type Video = { en: string; zh?: string };

export type GuideCard = {
  title: Bilingual;
  points: Bilingual[];
  /** Number the points. */
  steps?: boolean;
  art?: ArtName;
  /** Drawing for the topic tile only, when the card leads with a list. */
  tile?: ArtName;
  /** A picture of our own 3D player: public/sessions/<name>.webp. */
  still?: string;
  /** Only a small link. People come here to avoid being sent to YouTube. */
  video?: Video;
  places?: Place[];
  link?: { label: Bilingual; url: string };
  /** Up to three guides to offer next. */
  next?: string[];
};

const b = (en: string, zh: string): Bilingual => ({ en, zh });
const CHECK_SHOP = b("Call for price", "請致電詢價");
const NEWTON_WINTER = "https://newtonma.myrec.com/info/activities/program_details.aspx?ProgramID=30709";
const SPORTSMENS = "https://sportsmenstennis.org/adult/";
const SOCIAL = "https://tennisintheparks.com/adult-social-tennis-leagues/";
const FIND_PARTNER = { label: b("Find a Game", "找球友"), url: "#play" };
const LESSONS = ["beginner-lessons", "find-a-coach"];

/** A practice session's card is its first three cues; the page has the rest. */
const SESSION_CARDS: Record<string, GuideCard> = Object.fromEntries(
  SESSIONS.map((s): [string, GuideCard] => [
    s.id,
    { title: s.title, points: s.steps.slice(0, 3).map((x) => x.cue), steps: !!s.scene && s.scene !== "racquet" && s.scene !== "contact", still: s.id, next: s.next },
  ])
);

export const GUIDE_CARDS: Record<string, GuideCard> = {
  ...SESSION_CARDS,
  "where-to-restring": {
    title: b("Get your racquet strung", "球拍穿線店家"),
    tile: "stringer",
    points: [b("Call first. Prices and hours change.", "先打電話，價格與時間會變。")],
    places: [
      { name: "Boston Racket Stringing", town: "Newton", price: b("$30–40 with string", "含線 $30–40"), phone: "617-990-2330", url: "https://www.bostonracketstringing.com/" },
      { name: "Boston Ski + Tennis", town: "Newton", price: CHECK_SHOP, phone: "617-964-0820", url: "https://bostonskiandtennis.com/tennis/" },
      { name: "Cambridge Tennis Stringing", town: "Cambridge", price: CHECK_SHOP, phone: "617-902-0217" },
      { name: "Tennis & Squash Shop", town: "Belmont", price: CHECK_SHOP },
      { name: "M & M Tennis Services", town: "Wilmington", price: b("Picks up · about 48 hours", "可到府收送 · 約 48 小時"), url: "https://www.mmtennisshop.com/" },
    ],
    next: ["what-to-tell-the-stringer", "when-to-restring"],
  },
  "what-to-tell-the-stringer": {
    title: b("Pick your tension", "選擇磅數"),
    points: [
      b("Start mid-range. It's printed on your frame.", "從拍框標示範圍的中間值開始。"),
      b("Go lower for power and comfort.", "要力量與舒適：降低磅數。"),
      b("Go higher for control.", "要控球：提高磅數。"),
    ],
    art: "tension",
    next: ["string-types", "where-to-restring"],
  },
  "wrap-an-overgrip": {
    title: b("Wrap an overgrip", "纏外層握把布"),
    steps: true,
    points: [
      b("Start at the bottom, thin end first.", "從底部開始，細端先貼。"),
      b("Wrap up. Overlap a little each turn.", "往上纏，每圈稍微重疊。"),
      b("Cut the extra at an angle.", "斜剪多餘部分。"),
      b("Tape the top.", "頂端用膠帶固定。"),
    ],
    art: "overgrip",
    video: { en: "HNc34XlUBww", zh: "7HEgf8uIeCg" },
    next: ["overgrip-or-replacement-grip", "grip-size"],
  },
  "overgrip-or-replacement-grip": {
    title: b("Overgrip or base grip?", "外層握把布還是底層握把皮？"),
    art: "overgrip",
    points: [
      b("Overgrip: thin, on top. Change it often.", "外層：薄，常更換。"),
      b("Base grip: thick, glued. Lasts months.", "底層：厚、有黏膠，可用數月。"),
      b("Sweaty hands? Pick a dry overgrip.", "手汗多？選乾爽型。"),
    ],
    next: ["wrap-an-overgrip", "grip-size"],
  },
  "arm-or-elbow-pain": {
    title: b("Sore arm or elbow", "手臂或手肘痠痛"),
    points: [
      b("Rest it. See a doctor if it lasts.", "先休息，持續疼痛請就醫。"),
      b("Switch to softer strings.", "改用較軟的線。"),
      b("Have a shop check your grip size.", "請店家檢查握把尺寸。"),
    ],
    art: "strings",
    link: { label: b("Read the doctors' guide", "看骨科醫師說明"), url: "https://orthoinfo.aaos.org/en/diseases--conditions/tennis-elbow-lateral-epicondylitis/" },
    next: ["where-to-restring", "grip-size"],
  },
  "learn-a-stroke": {
    title: b("Learn the basic strokes", "學習基本動作"),
    still: "backhand",
    points: [b("Take one session at a time.", "一次學一個單元。"), b("Turn the 3D player. Slow it down.", "轉動 3D 球員，放慢動作。"), b("A coach fixes habits faster.", "教練能更快糾正習慣。")],
    next: ["hold-the-racquet", "forehand", "serve"],
  },
  "kick-serve": {
    title: b("Hit a kick serve", "上旋發球"),
    still: "serve-back",
    points: [b("Get a steady basic serve first.", "先把基本發球練穩。"), b("Then ask a coach to show you.", "再請教練示範。")],
    video: { en: "YjPH6_KrJgg" },
    next: ["serve", "private-lessons"],
  },
  "doubles-positions": {
    title: b("Where to stand in doubles", "雙打站位"),
    points: [
      b("One serves from the back.", "一人在底線發球。"),
      b("Their partner starts at the net.", "搭檔站網前。"),
      b("Across: one returns, one near the service line.", "對面：一人接發，一人站發球線附近。"),
    ],
    art: "doubles",
    next: ["how-scoring-works", "volley"],
  },
  "warm-up": {
    title: b("Warm up in 5 minutes", "五分鐘熱身"),
    still: "hop",
    points: [b("Do it before you hit.", "擊球前先做。"), b("Matters most in the cold.", "天冷時更重要。")],
    video: { en: "ac9RWaIee8s" },
    next: ["arm-or-elbow-pain", "winter-play"],
  },
  "tennis-shoes": {
    title: b("Shoes for tennis", "網球鞋"),
    still: "shoes",
    points: [
      b("First try? Sneakers are fine.", "第一次打：一般運動鞋即可。"),
      b("Play often? Get tennis shoes.", "常打：請穿網球鞋。"),
      b("Indoors: non-marking soles.", "室內：穿不留痕鞋底。"),
    ],
    next: ["getting-started", "first-racquet"],
  },
  "practice-alone": {
    title: b("Practice on a wall", "對牆練習"),
    still: "practice",
    points: [
      b("Try Boston Common or Peters Park.", "可試 Boston Common 或 Peters Park。"),
      b("Also Prince Street Park, Billings Field.", "還有 Prince Street Park、Billings Field。"),
      b("Older listings, so check before you go.", "資料較舊，出發前請確認。"),
    ],
    next: ["ball-machine", "forehand", "backhand"],
  },
  "recycle-tennis-balls": {
    title: b("Recycle old balls", "回收舊網球"),
    tile: "recycle",
    points: [b("Ask your club for a RecycleBalls bin.", "詢問球場是否有 RecycleBalls 回收箱。"), b("Have 100 or more? Mail them.", "超過 100 顆可郵寄。")],
    link: { label: b("Open RecycleBalls", "前往 RecycleBalls"), url: "https://www.recycleballs.org/" },
  },
  "getting-started": {
    title: b("Start playing tennis", "開始打網球"),
    steps: true,
    still: "ready",
    points: [
      b("Join a beginner class.", "報名初學者課程。"),
      b("Wear sneakers. Ask to borrow a racquet.", "穿運動鞋，先問能否借球拍。"),
      b("Book a public court to practice.", "預訂公共球場練習。"),
      b("Find a partner at your level.", "找程度相近的球友。"),
    ],
    next: ["first-lesson", "beginner-lessons", "first-racquet"],
  },
  "first-racquet": {
    title: b("Your first racquet", "第一支球拍"),
    points: [
      b("Big head: 105–115 sq in", "大拍面：105–115 平方英吋"),
      b("Light: 250–300 g", "重量輕：250–300 克"),
      b("Try one before you buy.", "先試打再買。"),
    ],
    art: "racquetBig",
    link: { label: b("Ask about demo racquets", "詢問試打球拍"), url: "https://bostonskiandtennis.com/tennis/" },
    next: ["used-racquet", "grip-size", "beginner-strings"],
  },
  "grip-size": {
    title: b("Find your grip size", "測量握把尺寸"),
    steps: true,
    points: [
      b("Open your hand, fingers together.", "手掌張開，手指併攏。"),
      b("Measure middle palm crease to ring fingertip.", "量掌心中線到無名指尖。"),
      b("Those inches are your size.", "英吋數就是你的尺寸。"),
      b("In between? Go smaller.", "介於兩者之間，選小的。"),
    ],
    art: "gripSize",
    next: ["first-racquet", "wrap-an-overgrip"],
  },
  "beginner-strings": {
    title: b("Strings for beginners", "初學者用線"),
    points: [
      b("Get synthetic gut. Cheap and comfortable.", "選合成羊腸線：便宜又舒適。"),
      b("Skip polyester for now. Too stiff.", "先別用聚酯線，太硬。"),
      b("New racquet? Its strings are fine.", "新球拍的原廠線就可以。"),
    ],
    art: "strings",
    next: ["where-to-restring", "when-to-restring"],
  },
  "beginner-lessons": {
    title: b("Beginner lessons", "初學者課程"),
    tile: "lesson",
    points: [b("Classes fill up. Check for open spots.", "名額有限，請先確認。")],
    places: [
      { name: "Netresults: Learn to Play", town: "Brookline", price: b("$280 for 7 weeks", "七週 $280"), when: b("Wed or Thu 7 PM · from Jan 6", "週三或週四 19:00 · 1/6 起"), until: "2027-02-27", phone: "781-239-9975", url: "https://www.netresultstennis.net/indoor-tennis-center/brookline-adult-early-spring-tennis-program" },
      { name: "Newton winter clinic", town: "Newton", price: b("$560–630 for the season", "整季 $560–630"), when: b("Jan to mid-March", "一月至三月中"), until: "2027-03-15", url: NEWTON_WINTER },
      { name: "Sportsmen's", town: "Dorchester", price: b("$27.50 a class", "每堂 $27.50"), when: b("Mon 11:30 AM · level 2.0–3.0", "週一 11:30 · 程度 2.0–3.0"), phone: "617-288-9092", url: SPORTSMENS },
      { name: "Framingham beginner class", town: "Wayland", price: b("$210 · non-residents $220", "$210 · 非居民 $220"), when: b("Thu 1 PM · Jan 14 – Feb 18", "週四 13:00 · 1/14 – 2/18"), until: "2027-02-18", phone: "508-532-5960", url: "https://framinghamma.myrec.com/info/activities/program_details.aspx?ProgramID=30086" },
      { name: "USTA beginner course", town: "Greater Boston", when: b("Spring to fall", "春季至秋季"), url: SOCIAL },
    ],
    next: ["first-lesson", "group-or-private", "find-a-coach"],
  },
  "private-lessons": {
    title: b("Private lessons", "私人課程"),
    tile: "privateOne",
    points: [b("Prices are per hour.", "以每小時計價。"), b("Bring a friend to split the cost.", "找朋友一起分攤。")],
    places: [
      { name: "JCC Greater Boston", town: "Newton", price: b("$144 private · $78 semi-private", "一對一 $144 · 小班 $78"), phone: "617-558-6522", url: "https://www.bostonjcc.org/program/tennis/" },
      { name: "Newton Parks & Rec", town: "Newton", price: b("$140 for 1 · $165 for 2 · $210 for 3", "1 人 $140 · 2 人 $165 · 3 人 $210"), url: "https://newtonma.myrec.com/info/activities/program_details.aspx?ProgramID=30402" },
    ],
    next: ["beginner-lessons", "intermediate-clinics"],
  },
  "practice-with-friend": {
    title: b("Practice with a friend", "和朋友一起練"),
    steps: true,
    still: "rally-side",
    points: [b("Stand close. Two touches each.", "站近一點，每人碰兩下。"), b("Step back. One touch each.", "往後站，每人一下。"), b("Move to the baseline. Swing bigger.", "退到底線，揮拍加大。")],
    next: ["keep-a-rally", "which-balls", "how-scoring-works"],
  },
  "court-waiting": {
    title: b("Waiting for a court", "排隊等球場"),
    points: [b("Follow the sign at the court.", "以現場告示為準。"), b("Wait by the fence. Say you're next.", "在圍欄邊等，禮貌告知你是下一組。"), b("Walk on when their game ends.", "等他們打完再進場。")],
    art: "waiting",
    link: { label: b("Find another court", "找其他球場"), url: "#book" },
    next: ["court-etiquette", "practice-alone", "winter-play"],
  },
  "weekend-camps": {
    title: b("Adult tennis camps", "成人網球營"),
    tile: "camp",
    points: [b("Bring your own racquet.", "請自備球拍。"), b("Confirm the price before you book.", "報名前請先確認價格。")],
    places: [
      { name: "Ocean's Edge Resort", town: "Cape Cod", price: b("$695 · with a room $1,195", "$695 · 含住宿 $1,195"), when: b("Beginners OK · Apr 30 – May 2", "初學者可 · 4/30 – 5/2"), until: "2027-05-02", phone: "1-800-645-3226", url: "https://www.ussportscamps.com/tennis/nike/adult/adult-nike-tennis-camp-oceans-edge" },
      { name: "Mount Holyoke College", town: "South Hadley", price: b("$569, no housing", "$569，不含住宿"), when: b("Beginners OK · July 16–18", "初學者可 · 7/16–18"), until: "2027-07-18", phone: "1-800-645-3226", url: "https://www.ussportscamps.com/tennis/nike/mt-holyoke-adult-nike-tennis-camp" },
      { name: "Weymouth Club", town: "Weymouth", price: b("$439–599", "$439–599"), when: b("Not for new players · Jan, June–Aug", "不適合新手 · 1 月、6–8 月"), until: "2027-08-22", phone: "1-800-645-3226", url: "https://www.ussportscamps.com/tennis/nike/adult-nike-tennis-camp-weymouth-club" },
    ],
    next: ["beginner-lessons", "free-lessons", "first-racquet"],
  },
  "tennis-words": {
    title: b("Tennis words", "網球術語"),
    points: [b("Ace: a serve nobody touches.", "Ace：對手碰不到的發球。"), b("Alley: side strip, doubles only.", "Alley：兩側的雙打邊道。")],
    art: "words",
    next: ["how-scoring-works", "whose-point", "who-serves-next"],
  },
  "hand-blisters": {
    title: b("Blisters on your hand", "手起水泡"),
    points: [b("Stop when it's red or sore.", "發紅或疼痛就先停。"), b("Cover it. Don't pop it.", "蓋住保護，不要戳破。"), b("Getting worse? See a doctor.", "變嚴重請看醫生。")],
    art: "overgrip",
    link: { label: b("Dermatologists' advice", "皮膚科醫師建議"), url: "https://www.aad.org/public/everyday-care/injured-skin/burns/prevent-treat-blisters" },
    next: ["grip-size", "wrap-an-overgrip", "arm-or-elbow-pain"],
  },
  "singles-basics": {
    title: b("Play singles", "單打入門"),
    still: "singles",
    points: [b("Serve diagonally, from behind the line.", "站在底線後，斜線發球。"), b("After each shot, return to the middle.", "每次擊球後回到中間。")],
    next: ["how-scoring-works", "shots-long-or-net", "first-match"],
  },
  "shots-long-or-net": {
    title: b("Shots going long or in the net", "球出界或掛網"),
    points: [b("Aim higher: double the net's height.", "打高一點：約兩倍網高。"), b("Start close, then move back.", "先站近打，再慢慢往後。")],
    art: "netArc",
    next: ["keep-a-rally", "forehand", "find-a-coach"],
  },
  "cold-weather": {
    title: b("Tennis in the cold", "冷天打網球"),
    points: [b("Ice, frost or wet? Go indoors.", "結冰、有霜或濕滑？改打室內。"), b("Wear layers and grippy shoes.", "穿多層衣物與防滑球鞋。"), b("Warm up for 15 minutes.", "熱身 15 分鐘。")],
    art: "cold",
    link: { label: b("See indoor courts", "看室內球場"), url: "#book" },
    next: ["warm-up", "tennis-shoes", "practice-alone"],
  },
  "used-racquet": {
    title: b("Is a used racquet okay?", "可以買二手球拍嗎？"),
    points: [b("Yes. Used ones cost about $30–150.", "可以，二手約 $30–150。"), b("Old strings? Restring it.", "線太舊就重新穿線。"), b("Chipped paint is fine. Cracks aren't.", "掉漆沒關係，裂痕不行。")],
    art: "usedRacquet",
    next: ["first-racquet", "grip-size", "where-to-restring"],
  },
  "whose-point": {
    title: b("Whose point is it?", "這分算誰的？"),
    points: [b("Serve clips the net, lands in? Replay.", "發球擦網且落在界內：重發。"), b("Touch the net? You lose the point.", "碰到球網：失分。"), b("Don't catch a ball going out.", "球落地前別接，還不算出界。")],
    art: "whosePoint",
    next: ["court-etiquette", "how-scoring-works", "first-match"],
  },
  "first-match": {
    title: b("Your first match", "第一場比賽"),
    points: [b("Call your own lines. Not sure? It's in.", "自己判界，不確定就算界內。"), b("Server says the score out loud.", "發球方先報分。"), b("Nerves fade after a few games.", "打幾局後就不緊張了。")],
    art: "match",
    next: ["whose-point", "tennis-words", "social-and-flex-leagues"],
  },
  "stop-double-faults": {
    title: b("Stop double faulting", "減少雙發失誤"),
    still: "toss",
    points: [b("Practice only the toss. Catch it. Repeat.", "只練拋球，接住，再來一次。"), b("Still stuck? Book one lesson.", "還是卡住？上一堂課。")],
    next: ["serve", "kick-serve", "find-a-coach"],
  },
  "ball-machine": {
    title: b("Use a ball machine", "使用發球機"),
    points: [b("Rental balls cost extra.", "租借時球需另購。"), b("Public court? Ask the owner first.", "公共球場請先詢問管理單位。")],
    tile: "machine",
    places: [
      { name: "ServeBot Rentals", town: "Greater Boston", price: b("$45 half day · $75 full day", "半天 $45 · 全天 $75"), url: "https://www.servebotrentals.com/" },
      { name: "Winchester Indoor Tennis", town: "Winchester", price: b("$40 for 30 min · $79 an hour", "30 分鐘 $40 · 每小時 $79"), when: b("Court included", "含場地"), phone: "781-729-4040", url: "https://www.winchesterindoortennis.com/" },
    ],
    next: ["practice-alone", "which-balls"],
  },
  "adaptive-tennis": {
    title: b("Wheelchair and adaptive tennis", "輪椅與適應性網球"),
    points: [b("Ask for current dates and to reserve a chair.", "請先詢問最新日期並預約輪椅。")],
    tile: "wheelchair",
    places: [
      { name: "South Coast Wheelchair Tennis", town: "Hanover", price: b("Free · chairs to borrow", "免費 · 可借運動輪椅"), when: b("Teens and adults · Sundays", "青少年與成人 · 週日"), phone: "401-523-9864", url: "https://playtennis.usta.com/southcoastwheelchairtennisfoundation/Coaching/Book/6ce49b89-a10e-4929-adf0-1d2b5010d9b0" },
      { name: "Franciscan Children's", town: "Brighton", when: b("Children · sign up ahead", "兒童 · 需預先報名"), url: "https://franciscans.childrenshospital.org/family-resources/adaptive-sports-program" },
      { name: "USTA New England list", town: "New England", url: "https://www.usta.com/en/home/play/adult-tennis/programs/newengland/wheelchair-tennis.html" },
    ],
    next: ["free-lessons", "kids-start"],
  },
  "free-lessons": {
    title: b("Free tennis lessons", "免費網球課"),
    points: [b("No racquet or experience needed.", "不用自備球拍，零經驗也可以。"), b("Call first. Schedules change.", "先打電話，時間可能變動。")],
    tile: "free",
    places: [
      { name: "Sportsmen's community tennis", town: "Dorchester", price: b("Free · no sign-up", "免費 · 免報名"), when: b("Sundays 3–5 PM, school year", "學期間週日 15:00–17:00"), phone: "617-288-9092", url: "https://sportsmenstennis.org/community/free-tennis/" },
      { name: "Tennis in the Parks", town: "Greater Boston", price: b("See each town's price", "價格依各城鎮"), when: b("Mostly summer and fall", "多在夏秋兩季"), url: "https://tennisintheparks.com/tennis-in-the-parks/" },
    ],
    next: ["beginner-lessons", "first-lesson", "cost-to-start"],
  },
  "cost-to-start": {
    title: b("What does tennis cost?", "打網球要花多少？"),
    points: [b("You can start for free.", "可以從免費開始。"), b("Borrow a racquet before you buy one.", "先借球拍，別急著買。"), b("Share a private lesson to split the price.", "找人合上私人課分攤費用。")],
    art: "cost",
    next: ["free-lessons", "group-or-private", "first-racquet"],
  },
  "how-often-to-play": {
    title: b("How often should I play?", "多久打一次？"),
    points: [b("Once or twice a week is enough.", "每週一到兩次就夠。"), b("Try one lesson plus one practice.", "一堂課加一次練習。"), b("Forget winning for the first few months.", "前幾個月先別在意輸贏。")],
    art: "week",
    next: ["practice-alone", "keep-a-rally", "start-as-adult"],
  },
  "play-better-players": {
    title: b("Play with better players?", "該跟比我強的人打嗎？"),
    points: [b("Yes. You learn by playing them.", "可以，跟他們打能學到東西。"), b("Newer players? Practice one thing.", "對手較弱？專心練一個重點。"), b("Uneven? Use half the court.", "實力差太多？只打半場。")],
    still: "singles",
    next: ["social-and-flex-leagues", "first-match", "practice-with-friend"],
  },
  "which-balls": {
    title: b("Which balls do I buy?", "該買哪種球？"),
    points: [b("Hard court? Extra duty.", "硬地：選 Extra Duty。"), b("First rallies? Slower green dot balls.", "剛學對打：選較慢的綠點球。"), b("Wall practice? Pressureless. They keep their bounce.", "對牆練：選無壓球，彈性持久。")],
    art: "ballTypes",
    next: ["practice-alone", "recycle-tennis-balls", "first-racquet"],
  },
  "tennis-or-pickleball": {
    title: b("Tennis or pickleball?", "網球還是匹克球？"),
    points: [b("Pickleball: rallies come faster.", "匹克球：更快能對打。"), b("Tennis: bigger court, overhead serve.", "網球：場地更大、過頭發球。"), b("Not sure? Try a free tennis session.", "不確定？先試免費網球課。")],
    art: "courtSizes",
    next: ["free-lessons", "getting-started", "start-as-adult"],
  },
  "find-a-coach": {
    title: b("Find a good coach", "找到好教練"),
    points: [
      b("Ask players you know first.", "先問打球的朋友。"),
      b("Book one trial lesson, not ten.", "先試上一堂，別急著買十堂。"),
      b("Ask if court fees are extra.", "問清楚場地費是否另計。"),
    ],
    art: "coach",
    link: { label: b("USTA coach directory", "USTA 教練名錄"), url: "https://coachcare.usta.com/hc/en-us/articles/39652705307156-Coaching-Directory" },
    next: ["group-or-private", "private-lessons", "first-lesson"],
  },
  "first-lesson": {
    title: b("Your first lesson", "第一堂網球課"),
    art: "bring",
    points: [
      b("Bring water and a towel.", "帶水和毛巾。"),
      b("Wear sneakers. Ask to borrow a racquet.", "穿運動鞋，先問能否借球拍。"),
      b("It feels awkward at first. That's normal.", "一開始卡卡的很正常。"),
    ],
    next: ["beginner-lessons", "group-or-private", "start-as-adult"],
  },
  "group-or-private": {
    title: b("Group or private?", "團體課還是私人課？"),
    points: [
      b("Start with a group. Cheaper, and you meet people.", "先上團體課：便宜又能認識球友。"),
      b("Add a private lesson to fix one shot.", "想改善某一球再加私人課。"),
    ],
    art: "groupPrivate",
    next: ["beginner-lessons", "private-lessons", "find-a-coach"],
  },
  "start-as-adult": {
    title: b("Too late to start? No.", "現在開始不嫌晚"),
    art: "anyAge",
    points: [
      b("Beginner classes are made for adults.", "成人初學班就是為你設計的。"),
      b("Practice once or twice between lessons.", "兩堂課之間練一到兩次。"),
      b("Get coaching early. Habits stick.", "早點找教練，習慣很難改。"),
    ],
    next: ["first-lesson", "keep-a-rally", "beginner-lessons"],
  },
  "kids-start": {
    title: b("Start kids in tennis", "孩子學網球"),
    points: [b("Pick the ball by age.", "依年齡選球。"), b("Match the racquet to their height.", "球拍長度看身高。")],
    art: "kidsBalls",
    places: [
      { name: "Sportsmen's juniors", town: "Dorchester", price: b("Call for price", "請致電詢價"), when: b("Ages 5 and up", "5 歲以上"), phone: "617-288-9092", url: "https://sportsmenstennis.org/junior-tennis/" },
      { name: "Tenacity summer program", town: "Boston", price: b("Free", "免費"), when: b("Ages 6–15 · July and August", "6–15 歲 · 七、八月"), phone: "617-562-0900", url: "https://tenacity.org/summer-tennis-reading-program-boston/" },
    ],
    next: ["find-a-coach", "getting-started"],
  },
  "who-serves-next": {
    title: b("Who serves in a tiebreak?", "搶七誰發球？"),
    points: [
      b("First server: one point.", "先發者發 1 分。"),
      b("Then two points each.", "之後每人輪流發 2 分。"),
      b("Served first? You receive first next set.", "搶七先發者，下一盤先接發。"),
    ],
    art: "tiebreak",
    next: ["how-scoring-works", "court-etiquette"],
  },
  "how-scoring-works": {
    title: b("How to keep score", "網球計分"),
    points: [
      b("Game: 15, 30, 40, win.", "一局：15、30、40、勝。"),
      b("Set: first to 6 games, up by 2.", "一盤：先贏 6 局且領先 2 局。"),
      b("6–6? Tiebreak to 7, up by 2.", "6–6：搶七，需領先 2 分。"),
    ],
    art: "scoring",
    next: ["who-serves-next", "court-etiquette", "doubles-positions"],
  },
  "court-etiquette": {
    title: b("In, out and good manners", "界內界外與禮儀"),
    points: [
      b("Touches the line? It's in.", "碰到線就是界內。"),
      b("Not sure? Call it in.", "不確定就算界內。"),
      b("Cross other courts between points.", "等別人打完一分再通過。"),
      b("Others waiting? Follow the posted sign.", "有人等候時，請依現場告示。"),
    ],
    art: "line",
    next: ["whose-point", "how-scoring-works"],
  },
  "ntrp-ratings": {
    title: b("What's your level?", "你的程度是？"),
    points: [b("Pick the line that sounds like you.", "選最像你的描述。"), b("Play people within half a point.", "找差距 0.5 以內的球友。")],
    art: "levels",
    next: ["from-3-5-to-4-0", "post-a-game"],
  },
  "string-types": {
    title: b("Which strings?", "怎麼選線？"),
    points: [
      b("Comfort: multifilament.", "舒適：多股線。"),
      b("Value: synthetic gut.", "划算：合成羊腸線。"),
      b("Spin and control: polyester.", "旋轉與控球：聚酯線。"),
      b("Curious about poly? Try a hybrid.", "想試聚酯線？先用混線。"),
    ],
    art: "strings",
    next: ["what-to-tell-the-stringer", "where-to-restring"],
  },
  "when-to-restring": {
    title: b("When to restring", "何時換線"),
    points: [
      b("3 times a week = 3 times a year.", "每週打 3 次 = 每年換 3 次。"),
      b("Balls flying long? Strings may be dead.", "球老是飛出界？線可能疲乏了。"),
      b("Polyester: sooner.", "聚酯線要更常換。"),
    ],
    art: "restring",
    next: ["where-to-restring", "string-types"],
  },
  "upgrade-racquet": {
    title: b("Your next racquet", "升級球拍"),
    points: [
      b("Head: 98–105 sq in", "拍面：98–105 平方英吋"),
      b("Weight: 280–310 g", "重量：280–310 克"),
      b("Try fresh strings first. Cheaper.", "先換新線，比較省。"),
    ],
    art: "racquetMid",
    link: { label: b("Ask about demo racquets", "詢問試打球拍"), url: "https://bostonskiandtennis.com/tennis/" },
    next: ["string-types", "where-to-restring"],
  },
  "from-3-5-to-4-0": {
    title: b("From 3.5 to 4.0", "從 3.5 到 4.0"),
    steps: true,
    art: "levels",
    points: [
      b("Miss less. Consistency wins.", "減少失誤，穩定最重要。"),
      b("Choose the safer shot.", "選擇安全的球路。"),
      b("Fix your weakest shot.", "補強最弱的一項。"),
    ],
    next: ["intermediate-clinics", "social-and-flex-leagues"],
  },
  "intermediate-clinics": {
    title: b("Intermediate clinics", "中級課程"),
    tile: "lesson",
    points: [b("Classes fill up. Check for open spots.", "名額有限，請先確認。")],
    places: [
      { name: "Newton winter clinic", town: "Newton", price: b("$630 for the season", "整季 $630"), when: b("Tue, Thu, Fri", "週二、四、五"), until: "2027-03-15", url: NEWTON_WINTER },
      { name: "Sportsmen's doubles drills", town: "Dorchester", when: b("Wed 11 AM · 2.5–3.5", "週三 11:00 · 2.5–3.5"), phone: "617-288-9092", url: SPORTSMENS },
      { name: "Sportsmen's Fit-Hit", town: "Dorchester", price: b("$41 a class", "每堂 $41"), when: b("Fri 10 AM · 3.0–4.0", "週五 10:00 · 3.0–4.0"), phone: "617-288-9092", url: SPORTSMENS },
    ],
    next: ["from-3-5-to-4-0", "private-lessons"],
  },
  "social-and-flex-leagues": {
    title: b("Join a casual league", "參加休閒聯賽"),
    tile: "doubles",
    points: [
      b("Doubles: sign up alone, get a team.", "雙打：個人報名，會幫你編隊。"),
      b("Singles: set your own match times.", "單打：自行約時間。"),
      b("Free login. Fills in minutes.", "免費帳號即可，名額秒殺。"),
    ],
    link: { label: b("See leagues", "查看聯賽"), url: SOCIAL },
    next: ["usta-league", "post-a-game"],
  },
  "polyester-setup": {
    title: b("Setting up polyester", "聚酯線設定"),
    points: [
      b("String 5–10% lower than soft strings.", "磅數比軟線低 5–10%。"),
      b("Replace every 15–25 hours of play.", "每打 15–25 小時更換。"),
      b("Easier on the arm: hybrid.", "想減輕手臂負擔：混線。"),
      b("Arm hurts? Stop using it.", "手臂痛就停用。"),
    ],
    art: "tension",
    next: ["where-to-restring", "advanced-racquet"],
  },
  "advanced-racquet": {
    title: b("Racquets for fast swings", "快速揮拍者的球拍"),
    points: [
      b("Head: 90–98 sq in, head-light", "拍面：90–98 平方英吋，頭輕"),
      b("Carry a second, strung the same.", "多帶一支相同設定的球拍。"),
      b("Customizing: M & M, Wilmington.", "客製化：Wilmington 的 M & M。"),
    ],
    art: "racquetSmall",
    link: { label: b("Open M & M Tennis", "前往 M & M Tennis"), url: "https://www.mmtennisshop.com/" },
    next: ["polyester-setup", "competitive-teams"],
  },
  "usta-league": {
    title: b("Join a USTA League", "參加 USTA 聯賽"),
    tile: "doubles",
    steps: true,
    points: [
      b("Create a USTA account and join.", "建立 USTA 帳號並加入會員。"),
      b("Self-rate your level.", "自評程度。"),
      b("Ask the local coordinator for a team.", "請當地聯絡人協助找隊伍。"),
    ],
    link: { label: b("Find the coordinator", "尋找聯絡人"), url: "https://www.usta.com/en/home/play/adult-tennis/programs/newengland/find-a-local-league-coordinator.html" },
    next: ["ntrp-ratings", "social-and-flex-leagues"],
  },
  "competitive-teams": {
    title: b("Competitive team tennis", "競技團隊網球"),
    tile: "doubles",
    points: [b("Tryouts are usually in September.", "選拔通常在九月。"), b("Ask about joining mid-season.", "可詢問能否季中加入。")],
    places: [
      { name: "Sportsmen's teams", town: "Dorchester", phone: "617-288-9092", url: SPORTSMENS },
      { name: "Mouratoglou Center", town: "The Thoreau Club", url: "https://www.mouratoglou.com/en/international/boston/adult-tennis-program/" },
      { name: "USTA advanced social league", town: "Greater Boston", when: b("Level 4.0–5.0", "程度 4.0–5.0"), url: SOCIAL },
    ],
    next: ["usta-league", "advanced-racquet"],
  },
  "winter-play": {
    title: b("Play in winter", "冬天打球"),
    tile: "winter",
    points: [b("Outdoor nets often come down.", "戶外球網常會拆除。"), b("Go indoors. Many take non-members.", "改打室內，許多開放非會員。")],
    link: { label: b("See indoor courts", "查看室內球場"), url: "#book" },
    next: ["warm-up", "beginner-lessons"],
  },
  "post-a-game": {
    title: b("Find a partner", "找球友"),
    steps: true,
    points: [b("Open Find a Game.", "打開「找球友」。"), b("Say when, where and your level.", "寫下時間、地點與程度。"), b("Message the players who match.", "聯絡配對到的球友。")],
    link: FIND_PARTNER,
    next: ["ntrp-ratings", "contact-privacy"],
  },
  "contact-privacy": {
    title: b("Your contact details", "你的聯絡方式"),
    points: [b("Sharing a contact is optional.", "可以不留聯絡方式。"), b("If you add one, everyone can see it.", "留下的話，所有人都看得到。")],
    link: FIND_PARTNER,
  },
  "close-a-post": {
    title: b("Remove your post", "關閉你的貼文"),
    points: [b("Use the same phone and browser.", "使用同一支手機與瀏覽器。"), b("Tap Close this post.", "點選關閉貼文。"), b("Or wait. It expires in 14 days.", "或等 14 天自動到期。")],
    link: FIND_PARTNER,
  },
  "what-this-assistant-does": {
    title: b("What I can do", "我能做什麼"),
    points: [b("Find courts, partners, shops and lessons.", "找球場、球友、店家與課程。"), b("I can't book. I give you the link.", "我不能代訂，但會給你連結。")],
    link: { label: b("Book a Court", "預約球場"), url: "#book" },
  },
  "site-pages": {
    title: b("Find your way around", "網站導覽"),
    points: [b("Use the tabs at the top.", "使用上方的分頁。")],
    link: { label: b("Live Scores", "即時比分"), url: "#scores" },
  },
};

/** Cards offered as pictures before anyone has typed. */
export const START_TOPICS = ["getting-started", "free-lessons", "find-a-coach", "sweet-spot", "forehand", "how-scoring-works"];
