import type { Bilingual } from "./courtResources";
import type { MotionName, View } from "./motions";

// The practice sessions: one idea each, in the order to learn them. Everything
// about a session comes from here: the page, the 3D captions, the chat card,
// what the assistant may say, and the filming scripts in docs/lesson-scripts
// (run `npm run gen:scripts` after a change).
//
// Technique comes from the sources listed, not from memory. The player is
// right-handed; left-handers mirror everything.

export type Step = {
  /** Two or three words, on the button. */
  title: Bilingual;
  /** What to do, in nine words or fewer. */
  cue: Bilingual;
  /** The narrator's line. */
  say: Bilingual;
  /** For filming: what the picture must show. */
  film: string;
  /** Length of the shot in seconds. */
  secs: number;
  /** Where to stop in the 3D motion, in seconds. */
  at?: number;
  view?: ViewName;
};

export type Session = {
  id: string;
  title: Bilingual;
  /** The one question the session answers. */
  goal: Bilingual;
  /** What a visitor might type. This is how the assistant finds it. */
  asks: string;
  /** Close-ups have their own controls and camera. */
  scene: MotionName | "racquet" | "grip";
  view?: ViewName;
  steps: Step[];
  mistake: { wrong: Bilingual; fix: Bilingual };
  drill: Bilingual;
  /** A finished clip: public<clip>-en.mp4 and -zh.mp4, each with a .jpg poster. */
  clip?: { src: string; title: Bilingual };
  /** Anything else the assistant may say. */
  extra?: string;
  /** Kept only until our own film replaces it. */
  video?: { en: string; zh?: string };
  sources: string[];
  next: string[];
};

export type ViewName = "side" | "left" | "back" | "front" | "court" | "above";

const b = (en: string, zh: string): Bilingual => ({ en, zh });

export const VIEWS: Record<ViewName, View & { label: Bilingual }> = {
  side: { from: [4.5, 1.4, 0.32], at: [0, 1.05, -0.3], label: b("Side", "側面") },
  left: { from: [-4.5, 1.4, 0.32], at: [0, 1.05, -0.3], label: b("Side", "側面") },
  back: { from: [1.45, 1.72, 4.28], at: [0.1, 1.05, -0.3], label: b("Behind", "背面") },
  front: { from: [1.7, 1.5, -4.2], at: [0, 1.05, -0.2], label: b("Front", "正面") },
  court: { from: [2.7, 3, 6.2], at: [0, 1, -4], label: b("Behind", "背面") },
  above: { from: [30, 9, -9], at: [0, 0.6, -12.6], label: b("Side", "側面") },
};

const LTA = "https://www.lta.org.uk/play/tennis-tips-and-techniques/";
const NIKE_FOREHAND = "https://www.nike.com/a/tennis-forehand-how-to";
const TWO_HANDED = "https://www.tennis.com/news/articles/six-steps-to-the-perfect-two-handed-backhand";
const USTA_BACKHAND = "https://www.usta.com/en/home/improve/tips-and-instruction/national/learning-the-basics--backhand.html";

export const SESSIONS: Session[] = [
  {
    id: "sweet-spot",
    title: b("Find the sweet spot", "找到甜蜜點"),
    goal: b("How does a clean hit feel?", "打中甜蜜點是什麼感覺？"),
    asks: "Where is the sweet spot on the racquet? How do I know I'm hitting the sweet spot? Why does my racquet vibrate?",
    scene: "racquet",
    steps: [
      { title: b("Center", "拍面中央"), cue: b("Aim near the center of the strings.", "瞄準拍線中央附近。"), say: b("Watch the green patch. Contact here feels solid with very little vibration.", "看球拍上的綠色區域。打中這裡時，手感扎實，震動很小。"), film: "Close-up of a racquet head, strings facing camera. A glowing lime oval marks the middle of the strings. A ball meets the oval and leaves cleanly. The frame stays still.", secs: 5 },
      { title: b("Off-center", "偏離中心"), cue: b("Watch the handle twist on an off-center hit.", "打偏時，注意拍柄如何扭轉。"), say: b("Move the ball toward the side and notice how the racquet turns in your hand.", "把球移到拍面一側，感受球拍在手裡扭轉的幅度。"), film: "Same close-up. The ball lands halfway between the middle and the edge. The frame shivers and turns slightly around its handle. Show the shake with thin wave lines.", secs: 5 },
      { title: b("Frame", "拍框"), cue: b("Clip the rim and the ball can veer.", "擦到拍框時，球可能會飛偏。"), say: b("Compare the rebound off the frame with the first ball you hit near the center.", "比較打到拍框和打在拍面中央時，球反彈的方向。"), film: "Same close-up. The ball clips the edge of the frame and shoots off to the side.", secs: 4 },
    ],
    mistake: { wrong: b("You swing harder after a mishit.", "一打偏就更用力揮拍。"), fix: b("Slow down until you can feel the ball meet the strings.", "放慢揮拍，感受球碰到拍線的瞬間。") },
    drill: b("Hold the racquet still. Tap a ball against the center, then the edge. Which spot shakes your hand less?", "握穩球拍，拿球輕敲拍面中央，再敲邊緣。哪裡讓手感到的震動較小？"),
    extra: "The exact place differs by racquet and is often slightly above the middle. It is where you feel the least shake, which is not the same as where the ball leaves fastest.",
    sources: ["https://www.comsol.com/blogs/the-physics-of-tennis-racket-sweet-spots/", "https://doittennis.com/blogs/news/things-to-know-about-the-sweet-spot-on-a-tennis-racquet", "https://physics.usyd.edu.au/~cross/tennis.html (search summary)", "https://twu.tennis-warehouse.com/learning_center/location.php (search summary: hits off the long axis twist the racquet)", `${LTA}how-to-hit-a-tennis-backhand`],
    next: ["hold-the-racquet", "contact-point", "first-racquet"],
  },
  {
    id: "hold-the-racquet",
    scene: "grip",
    title: b("Hold the racquet", "怎麼握拍"),
    goal: b("How do I change grips between shots?", "不同球路該怎麼換握法？"),
    asks: "How do I hold a tennis racquet? Which grip: eastern, continental or semi-western?",
    steps: [
      { title: b("Forehand", "正拍"), cue: b("Shake hands with the handle for an eastern grip.", "像握手一樣握住拍柄，找到東方式握法。"), say: b("Hold the strings upright and bring your palm to the side of the handle.", "讓拍面直立，手掌從側面貼上拍柄。"), film: "Extreme close-up of a right hand and a racquet handle, strings upright like a door. The palm slides onto the side of the handle, exactly like a handshake (eastern forehand grip). Fingers slightly spread, relaxed.", secs: 6 },
      { title: b("Serve or volley", "發球或截擊"), cue: b("Turn one bevel to a continental grip.", "沿著拍柄轉一個斜面，換成大陸式握法。"), say: b("Slide the base knuckle of your index finger one bevel toward the top, as if holding a hammer.", "將食指根部的指節往上移一個斜面，就像握鐵鎚。"), film: "Same close-up. The hand turns onto the top edge of the handle, thumb and first finger making a V along the top, as if about to tap in a nail (continental grip). Cut briefly to a hammer in the same hand position.", secs: 6 },
      { title: b("Backhand", "雙手反拍"), cue: b("Add your other hand just above the first.", "另一隻手緊接著握在上方。"), say: b("Keep your playing hand near the butt cap and fit your other hand directly above it.", "慣用手靠近握把底蓋，另一隻手緊貼在上方。"), film: "Same close-up. The right hand holds the bottom of the handle in the hammer grip. The left hand joins directly above, touching it, palm on the side of the handle.", secs: 6 },
      { title: b("Release", "放鬆"), cue: b("Soften your fingers between shots.", "兩次擊球之間，放鬆手指。"), say: b("Ease the pressure so the handle can turn in your hand before the next shot.", "稍微鬆開手指，下一球前就能順利轉動拍柄。"), film: "The hand opens and closes softly on the handle. On-screen dial from 0 to 10 settles on 3.", secs: 4 },
    ],
    mistake: { wrong: b("You hold so tightly that the grip sticks.", "握得太緊，換握法時卡住。"), fix: b("Support the throat with your free hand while you switch.", "換握法時，用另一隻手托住拍喉。") },
    drill: b("Alternate between the handshake and hammer grips five times. Look down after each change to check your index knuckle.", "在握手式和握鎚式之間來回切換五次，每次都低頭確認食指根部的位置。"),
    extra: "The shaking-hands grip is called eastern; many sources call it the easiest first grip. The hammer grip is called continental. Semi-western comes later, for more topspin.",
    video: { en: "XH5ZQRNzk6U", zh: "fW3KHFind9M" },
    sources: [`${LTA}how-to-play-a-tennis-forehand/`, `${LTA}how-to-improve-your-tennis-volleys/`, TWO_HANDED, USTA_BACKHAND],
    next: ["split-step", "forehand", "grip-size"],
  },
  {
    id: "split-step",
    title: b("Ready and split step", "準備與墊步"),
    goal: b("When should I split-step?", "什麼時候該墊步？"),
    asks: "What is the ready position? What is a split step and when do I do it? I'm always late to the ball. Basic footwork?",
    scene: "split",
    view: "front",
    steps: [
      { title: b("Ready", "準備"), cue: b("Bend your knees and hold the racquet forward.", "膝蓋微彎，球拍放在身前。"), say: b("Balance on the balls of both feet so you can move either way.", "重心放在兩腳前掌，準備往任一側移動。"), film: "Full body from the front. Player waits behind the baseline, feet shoulder-width apart, knees slightly bent, racquet at chest height, both hands on it.", secs: 4, at: 0.2, view: "front" },
      { title: b("Lift", "輕跳"), cue: b("Start a small hop as your opponent swings.", "對手揮拍時，輕輕跳起。"), say: b("Lift just enough to let both feet leave the ground together.", "雙腳同時稍微離地就夠了。"), film: "Same angle, slow motion. As the opponent in the background starts to swing, the player hops just 2 to 3 inches (5 to 7 cm) off the ground, both feet together in time.", secs: 4, at: 0.84, view: "front" },
      { title: b("Land", "落地"), cue: b("Land softly as the ball leaves their strings.", "球離開對手拍面時，雙腳輕輕落地。"), say: b("Keep your feet apart and let your knees absorb the landing.", "雙腳分開，屈膝緩衝。"), film: "The feet land slightly wider than the shoulders, knees bend deeper, at the same moment the opponent's racquet meets the ball. Freeze for half a second.", secs: 4, at: 1.06, view: "front" },
      { title: b("First step", "跨出第一步"), cue: b("Push off toward the incoming ball.", "蹬地，朝來球方向踏出第一步。"), say: b("Turn your shoulders as you push off the foot opposite the ball.", "用來球另一側的腳蹬地，同時轉肩。"), film: "The player pushes off the far foot, steps out toward the ball with the near foot and turns the shoulders. Racquet goes with the shoulders.", secs: 4, at: 1.8, view: "back" },
    ],
    mistake: { wrong: b("You are still in the air when the ball reaches you.", "球快到了，雙腳還在空中。"), fix: b("Keep the hop low enough to change direction immediately.", "降低跳起的高度，落地就能改變方向。") },
    drill: b("Have a partner point left or right as you land. Take one quick step that way, reset, and repeat six times.", "請同伴在你落地時指向左或右。往該方向快踏一步再回位，重複六次。"),
    sources: ["https://www.playyourcourt.com/news/improve-tennis-footwork/", "https://crunchtimecoaching.com/best-tennis-footwork-drills-for-beginners/", `${LTA}how-to-play-a-tennis-forehand/`],
    next: ["contact-point", "forehand", "return-serve"],
  },
  {
    id: "contact-point",
    title: b("Contact point", "擊球點"),
    goal: b("Where should the ball meet my strings?", "球和拍面應該在哪裡接觸？"),
    asks: "What is the contact point or contact stance? How far from the ball should I stand? Should I stand sideways? Why do I hit late or feel cramped?",
    scene: "contact",
    view: "side",
    steps: [
      { title: b("Out front", "身前擊球"), cue: b("Meet a comfortable bounce out front, near waist height.", "來球彈到腰部附近時，在身前擊球。"), say: b("From the side, look for daylight between your front foot and the ball on this closed-stance forehand.", "從側面看，這個閉鎖式正拍的擊球點比前腳再往前一些。"), film: "Player frozen at forehand contact, seen from behind and then from the side. The ball is on the strings, clearly ahead of the front hip, between knee and waist height, a comfortable arm's length to the side. Green tick on screen.", secs: 6, at: 0.6, view: "side" },
      { title: b("Late", "太晚"), cue: b("If the ball passes your hip, turn earlier.", "球已越過髖部才擊球，下次要提早轉身。"), say: b("Watch the ball drift back alongside the player. Starting the turn earlier gives the swing time.", "注意球如何退到身體旁邊。提早轉身，揮拍就有足夠的時間。"), film: "Same framing. Same frozen pose but the ball is level with the back hip, weight on the back foot, strings pointing off to the side. Red cross on screen.", secs: 5, at: 2.2, view: "side" },
      { title: b("Crowded", "太擠"), cue: b("Move sideways to give your elbow room.", "橫移調整，讓手肘有活動空間。"), say: b("Look from behind. If your elbow is pinned to your ribs, shuffle farther from the bounce.", "從後方看，若手肘貼緊身體，就用小碎步離彈跳點遠一些。"), film: "Same framing from behind. The ball is almost against the body, elbow squeezed to the ribs, racquet pointing up. Red cross on screen.", secs: 5, at: 3.7, view: "back" },
    ],
    mistake: { wrong: b("You plant your feet early and reach for every ball.", "雙腳太早站定，每一球都得伸手去搆。"), fix: b("Use short adjustment steps to set the distance.", "用小碎步調整身體和球的距離。") },
    drill: b("Drop a ball to your forehand side. Hit gently and ask a partner to watch from the side. Was contact ahead of your front shoe?", "在正拍側落球，輕輕擊出。請同伴從側面看，擊球點有沒有在前腳鞋尖前方？"),
    extra: "Turn side-on as the ball comes, so there is room to swing.",
    sources: [`${LTA}how-to-play-a-tennis-forehand/`, `${LTA}how-to-hit-a-tennis-backhand`, USTA_BACKHAND],
    next: ["forehand", "backhand", "keep-a-rally"],
  },
  {
    id: "forehand",
    title: b("Forehand", "正拍"),
    goal: b("How do I meet a forehand out front?", "正拍怎麼在身前擊球？"),
    asks: "How do I hit a forehand? Why is my forehand bad?",
    scene: "forehand",
    view: "side",
    steps: [
      { title: b("Turn", "轉身"), cue: b("Turn your shoulders as the ball approaches.", "來球靠近時，先轉動雙肩。"), say: b("Let your shoulders take the racquet back while your eyes follow the ball.", "用轉肩帶動球拍往後，眼睛跟著球。"), film: "Side view, full body. From the ready position the player turns shoulders, hips and racquet as one unit until side-on to the net. The free hand points toward the ball.", secs: 4, at: 0.95, view: "side" },
      { title: b("Step in", "向前踏步"), cue: b("Step forward as the racquet head drops.", "拍頭下降時，前腳向前踏。"), say: b("Set your front foot and let the racquet head settle below the incoming ball.", "前腳踩穩，讓拍頭降到來球下方。"), film: "The racquet loops back and drops below the height of the ball. The front foot steps toward the net. Free hand still in front.", secs: 3, at: 1.38, view: "side" },
      { title: b("Contact", "擊球"), cue: b("Meet the ball ahead of your front foot.", "在前腳稍前方擊球。"), say: b("On this closed-stance forehand, meet the ball near waist height with space beside you.", "這個閉鎖式正拍在腰部附近擊球，身體側面要留出揮拍空間。"), film: "Slow motion then freeze. Strings meet the ball ahead of the front hip, between knee and waist height, strings facing the target. Hips and chest have turned toward the net. A small ring marks the contact point.", secs: 5, at: 1.75, view: "side" },
      { title: b("Follow through", "隨揮"), cue: b("Swing through the ball toward your opposite shoulder.", "向前揮過擊球點，收向另一側肩膀。"), say: b("Allow your chest to turn and let the racquet finish high across your body.", "胸口隨著揮拍轉動，球拍自然收在身體另一側的高處。"), film: "The racquet carries on forward and up and ends over the left shoulder, elbow pointing toward the net. Player balanced on the front foot.", secs: 4, at: 2.5, view: "back" },
    ],
    mistake: { wrong: b("Your racquet stops as soon as the ball leaves.", "球剛離開拍面，揮拍就停了。"), fix: b("Keep the racquet moving forward and up through contact.", "擊球後，球拍繼續往前、往上走。") },
    drill: b("Make five slow swings without a ball. Then drop-feed five forehands and hold each finish for a count of two.", "先空揮五次，再自己落球打五個正拍。每次收拍後，保持平衡數兩拍。"),
    clip: { src: "/learn/forehand-contact", title: b("Contact point, up close", "擊球點特寫") },
    extra: "While learning, a short push-like finish is fine and gives more control. After the shot, go back to the middle of the baseline.",
    sources: [`${LTA}how-to-play-a-tennis-forehand/`, NIKE_FOREHAND],
    next: ["contact-point", "backhand", "practice-alone"],
  },
  {
    id: "backhand",
    title: b("Two-handed backhand", "雙手反拍"),
    goal: b("How do both hands work on a backhand?", "雙手反拍時，兩隻手怎麼配合？"),
    asks: "How do I hit a backhand? Why is my backhand bad? One hand or two?",
    scene: "backhand",
    view: "left",
    steps: [
      { title: b("Set both hands", "雙手就位"), cue: b("Keep your dominant hand below your other hand.", "慣用手握在下方，另一隻手在上方。"), say: b("Keep both hands together as you turn and look over your front shoulder.", "雙手一起帶拍轉身，視線越過前肩看球。"), film: "Side view from the player's left. Both hands on the racquet, the player turns shoulders and hips together until the right shoulder points at the net and the chin is over it. Weight on the back foot.", secs: 4, at: 0.95, view: "left" },
      { title: b("Drop", "降低拍頭"), cue: b("Step in and lower the racquet below the ball.", "向前踏步，拍頭降到球的下方。"), say: b("Create space beside your front hip for both arms to swing.", "前側髖部旁要留出雙臂揮動的空間。"), film: "The racquet head drops below the height of the ball, end of the handle pointing at the ball. The front (right) foot steps toward the net.", secs: 3, at: 1.38, view: "left" },
      { title: b("Contact", "擊球"), cue: b("Meet the ball slightly forward with soft elbows.", "手肘微彎，在身體稍前方擊球。"), say: b("Let the arms move together. This two-handed contact can be closer than a one-handed backhand.", "雙臂一起向前揮。雙手反拍的擊球點可以比單手反拍更靠近身體。"), film: "Slow motion then freeze. Strings meet the ball ahead of the front hip, a little to the player's left, between knee and waist height, both elbows slightly bent. A small ring marks the contact point.", secs: 5, at: 1.75, view: "left" },
      { title: b("Finish high", "高處收拍"), cue: b("Guide both hands up toward your opposite shoulder.", "雙手一起帶拍收向另一側肩膀。"), say: b("Turn your chest through the shot and let both hands finish together.", "胸口跟著擊球轉動，雙手一起完成收拍。"), film: "Both hands carry the racquet up and over the right shoulder, elbows high, chest now facing the net. The back hip has come through.", secs: 4, at: 2.5, view: "back" },
    ],
    mistake: { wrong: b("The ball crowds your elbows before you can swing.", "還沒揮拍，來球就擠到手肘旁。"), fix: b("Turn before the bounce and adjust with small steps.", "球落地前先轉身，再用小碎步調整位置。") },
    drill: b("Have a partner feed six gentle backhands. After each shot, check that both hands stayed on the handle through the finish.", "請同伴餵六個輕鬆的反拍球。每次收拍後，確認雙手都還握在拍柄上。"),
    clip: { src: "/learn/backhand-contact", title: b("One-handed version: contact point", "單手反拍的擊球點") },
    extra: "Two hands is easier to start with than one. The writing hand goes at the bottom, the other hand above it.",
    sources: [`${LTA}how-to-hit-a-tennis-backhand`, TWO_HANDED, USTA_BACKHAND],
    next: ["contact-point", "volley", "practice-alone"],
  },
  {
    id: "keep-a-rally",
    title: b("Keep a good rally", "打出好的來回球"),
    goal: b("How can we keep a rally going?", "怎麼讓來回球打得更久？"),
    asks: "How do I keep a rally going? What makes a good rally or a good hit? I keep missing or hitting the net.",
    scene: "rally",
    view: "court",
    steps: [
      { title: b("Easy pace", "控制球速"), cue: b("Send your partner a ball they can reach.", "把球送到同伴容易接到的位置。"), say: b("Start with a smooth swing and give your partner time to set up.", "先平順地揮拍，留時間讓同伴準備。"), film: "The near player hits a relaxed, unhurried forehand. The ball floats over the net.", secs: 4, at: 1.75, view: "court" },
      { title: b("Net clearance", "過網高度"), cue: b("Aim a few feet above the net.", "瞄準網帶上方約一公尺。"), say: b("Follow the arc over the net. A little extra height gives you room for error.", "觀察球越過球網的弧線。多留一點高度，就多一點容錯空間。"), film: "Wide view from behind the near player. A dotted white arc shows the ball passing about 3 feet (1 m) above the net and landing deep on the other side.", secs: 5, at: 2.73, view: "above" },
      { title: b("Recover", "回位"), cue: b("Return to ready before the next bounce.", "下一次彈跳前，回到準備姿勢。"), say: b("Recover toward the middle with your racquet in front as your partner prepares.", "同伴準備擊球時，往中間回位，球拍放在身前。"), film: "The near player shuffles back to the middle of the baseline, racquet in front, on the balls of the feet, while the ball is on the far side.", secs: 4, at: 3.6, view: "court" },
    ],
    mistake: { wrong: b("Your fastest shots keep catching the net.", "一加快球速，球就掛網。"), fix: b("Reduce the pace and aim higher over the tape.", "放慢球速，把目標提高到網帶上方。") },
    drill: b("Start on opposite service lines. Count ten shots together, then each take one step back and try again.", "兩人各站在一邊的發球線，一起連打十拍，再各退一步重來。"),
    sources: [`${LTA}how-to-play-better-tennis-rallies/`],
    next: ["practice-with-friend", "shots-long-or-net", "split-step"],
  },
  {
    id: "volley",
    title: b("Volley", "截擊"),
    goal: b("How do I control a volley at the net?", "網前截擊怎麼控制方向？"),
    asks: "How do I volley or play at the net?",
    scene: "volley",
    view: "side",
    steps: [
      { title: b("Hands up", "舉拍"), cue: b("Start with your racquet at chest height.", "球拍先舉到胸口高度。"), say: b("Hold the racquet in front where you can move it to either side.", "把球拍放在身前，方便往兩側移動。"), film: "Side view. Player stands a couple of steps back from the net, knees bent, racquet head up in front of the chest, hammer grip, free hand on the throat of the racquet.", secs: 4, at: 0.15, view: "side" },
      { title: b("Turn slightly", "小幅轉肩"), cue: b("Turn just enough to face the incoming ball.", "小幅轉肩，讓拍面迎向來球。"), say: b("Keep the racquet where you can see it as you turn.", "轉肩時，球拍始終留在視線內。"), film: "Shoulders turn slightly. The racquet stays in front of the body and never goes behind the shoulder. The head stays up.", secs: 3, at: 0.8, view: "side" },
      { title: b("Block", "向前擋球"), cue: b("Step toward the ball and block it early.", "迎球踏步，在身前提早擋球。"), say: b("Meet the ball before it bounces with the strings facing your target.", "球落地前就擊球，讓拍面朝向目標。"), film: "Slow motion. The front foot steps forward as the strings meet the ball high and in front of the body, beside the head and not in front of the face. Like a high five.", secs: 4, at: 1.2, view: "side" },
      { title: b("Hold", "穩住拍面"), cue: b("Keep the finish short and the strings steady.", "隨揮要短，拍面保持穩定。"), say: b("Let the racquet travel a short distance forward, then bring it back to ready.", "球拍往前送一小段，就回到準備位置。"), film: "The hand squeezes the handle and the racquet stops just past contact, strings still facing the target. Hold for one second.", secs: 3, at: 1.7, view: "back" },
    ],
    mistake: { wrong: b("You take the racquet behind you and run out of time.", "引拍拉到身後，來不及擊球。"), fix: b("Turn your shoulders a little and keep your hands in sight.", "輕輕轉肩，雙手留在視線內。") },
    drill: b("Have a partner toss five balls to your forehand at chest height. Volley each back and hold the finish for a second.", "請同伴往正拍側拋五顆胸口高度的球。逐球截回去，收拍時停一秒。"),
    extra: "Use the hammer (continental) grip for both sides. Don't stand right on top of the net, and don't touch it.",
    sources: [`${LTA}how-to-improve-your-tennis-volleys/`, "https://www.usta.com/en/home/improve/tips-and-instruction/national/learning-the-basics--volleys.html"],
    next: ["hold-the-racquet", "serve", "doubles-positions"],
  },
  {
    id: "serve",
    title: b("Serve", "發球"),
    goal: b("How do I time my toss and serve?", "拋球和發球動作怎麼配合？"),
    asks: "How do I hit a serve? Serve tips for beginners? How do I toss the ball?",
    scene: "serve",
    view: "side",
    steps: [
      { title: b("Set up", "站好位置"), cue: b("Stand sideways behind the baseline with hands together.", "側身站在底線後，雙手靠攏。"), say: b("Start with a continental grip and both feet behind the line.", "用大陸式握拍，雙腳站在底線後方。"), film: "Side view, full body. Right-handed player stands sideways behind the baseline, ball held against the racquet strings in front of the chest, hammer grip.", secs: 4, at: 0.1, view: "side" },
      { title: b("Lift", "向上托球"), cue: b("Lift the ball smoothly with a straight arm.", "手臂伸直，平穩地把球托起。"), say: b("Let the ball roll gently off your fingers without flicking your wrist.", "讓球輕輕離開指尖，手腕保持穩定。"), film: "The left arm rises straight, like lifting a glass, and lets go of the ball above head height. The ball goes up slightly in front, toward one o'clock. The racquet arm swings back at the same time.", secs: 5, at: 1.28, view: "side" },
      { title: b("Load", "蓄力"), cue: b("Keep your tossing arm up as you coil.", "轉身蓄力時，拋球手保持舉高。"), say: b("Look up at the ball while the racquet prepares behind you.", "拍子在身後準備時，抬頭看球。"), film: "Freeze. Left arm points up at the ball, right elbow bent at about 90 degrees with the racquet up behind the head, knees bent, eyes on the ball. The outline briefly matches a small gold trophy.", secs: 5, at: 1.7, view: "side" },
      { title: b("Reach", "伸展擊球"), cue: b("Reach up to meet the ball slightly ahead.", "向上伸展，在身體稍前方擊球。"), say: b("Swing up to a comfortable full reach with the ball just in front of you.", "往上揮拍，手臂自然伸展，在身體稍前方碰球。"), film: "Slow motion. The racquet drops behind the back, then swings up. The player rises onto the toes, without jumping. The arm is fully stretched when the strings meet the ball at the top of the toss, slightly in front.", secs: 5, at: 2.2, view: "side" },
      { title: b("Balance", "平衡收拍"), cue: b("Finish across your body and regain balance.", "球拍收向身體另一側，站回平衡。"), say: b("Follow the swing across your body and get ready for the return.", "讓球拍自然揮到另一側，準備接下一球。"), film: "The racquet swings down past the left leg. The left foot stays where it is behind the line and the back heel comes up. The player finishes balanced, looking at the target.", secs: 4, at: 2.9, view: "back" },
    ],
    mistake: { wrong: b("You chase a different toss on every serve.", "每次拋球都得追著球打。"), fix: b("Let a poor toss drop and reset your stance.", "拋偏了就讓球落地，重新站好。") },
    drill: b("Practice five tosses without swinging. Once you can reach the same spot comfortably, add five easy serves.", "先只拋球五次，不揮拍。能輕鬆碰到同一位置後，再試五個輕發球。"),
    extra: "Keep both feet behind the baseline until you hit the ball. Beginners can keep their feet still; the jump comes later. Many coaches call the toss the most important part.",
    sources: ["https://www.nike.com/a/how-to-serve-in-tennis", "https://www.head.com/rs/stories/how-to-serve-in-tennis (search summary)", "https://www.usta.com/en/home/improve/tips-and-instruction/national/tennis-101--serving.html"],
    next: ["stop-double-faults", "return-serve", "keep-a-rally"],
  },
  {
    id: "return-serve",
    title: b("Return of serve", "接發球"),
    goal: b("How do I return a fast serve?", "發球很快時怎麼接？"),
    asks: "How do I return a serve? Where do I stand to return? Why do I miss fast serves?",
    scene: "return",
    view: "side",
    steps: [
      { title: b("Starting spot", "起始位置"), cue: b("Start a step behind the baseline.", "先站在底線後約一步。"), say: b("Give yourself room to see the serve and adjust your position for its speed.", "留出觀察發球的空間，再按球速調整站位。"), film: "Full body from behind. The player waits about 3 feet (1 m) behind the baseline, wide stance, knees bent, racquet in front at chest height. The server is small in the distance.", secs: 4, at: 0.15, view: "back" },
      { title: b("Split-step", "墊步"), cue: b("Land lightly as the server strikes.", "對手發球擊中球時，輕輕落地。"), say: b("Time a small split-step to the server’s swing so you can push either way.", "配合發球者揮拍的時機小墊步，準備往兩側蹬地。"), film: "Front view, slow motion. The player takes a tiny hop and lands with feet wide and knees bent at the same moment the server's racquet meets the ball.", secs: 4, at: 0.9, view: "front" },
      { title: b("Compact turn", "短引拍"), cue: b("Turn your shoulders and keep the swing compact.", "轉肩，縮短引拍。"), say: b("Use a short turn to line up the strings with the incoming serve.", "小幅轉肩，讓拍面對準來球。"), film: "Side view. The shoulders turn and the racquet goes with them but never passes behind the body. A faint outline shows a full forehand backswing for comparison, crossed out.", secs: 4, at: 1.5, view: "side" },
      { title: b("Guide it back", "送回深區"), cue: b("Meet it out front and aim deep.", "在身前接球，瞄準對方後場。"), say: b("Let the speed of the serve help carry the return toward the middle of the court.", "借用發球的速度，把球送向對方球場中間的深處。"), film: "Side view, slow motion then freeze. Strings meet the ball in front of the body at about hip height. Then a wide view: the ball lands deep in the middle of the far court.", secs: 5, at: 1.9, view: "side" },
    ],
    mistake: { wrong: b("Your backswing is still going when the ball arrives.", "球已到身前，拍子還在往後拉。"), fix: b("Prepare with a short shoulder turn and a quiet wrist.", "小幅轉肩就位，手腕保持穩定。") },
    drill: b("Return ten gentle serves toward the middle. Count how many land beyond the service line.", "接十個輕發球，往球場中間回擊。數一數有幾球落在發球線後方。"),
    extra: "Against a slow second serve, move closer and keep the swing short. Crosscourt is the safest direction in doubles, away from the net player.",
    sources: ["https://www.playyourcourt.com/news/how-to-return-big-serves-in-tennis-a-step-by-step-guide/", "https://tennis.com/news/articles/master-every-stroke-return-of-serve", "https://www.tennis.com/news/articles/strong-reply", "https://tenniscreative.com/?p=533"],
    next: ["split-step", "keep-a-rally", "doubles-positions"],
  },
  {
    id: "overhead",
    title: b("Overhead smash", "高壓球"),
    goal: b("How do I move for an overhead?", "高壓球該怎麼移位？"),
    asks: "How do I hit an overhead or smash? What do I do with a lob or a high ball?",
    scene: "overhead",
    view: "side",
    steps: [
      { title: b("Track the lob", "追蹤高球"), cue: b("Turn sideways and point up with your free hand.", "側身，用空手指向高球。"), say: b("As the lob rises, turn your shoulders and track the ball above your pointing hand.", "挑高球升起時先轉肩，沿著手指的方向看球。"), film: "Side view near the net, full body. A high lob goes up. The player turns about 90 degrees side-on as both arms rise together: the left hand points at the ball, the racquet goes straight up beside the right ear.", secs: 4, at: 0.85, view: "side" },
      { title: b("Adjust", "調整腳步"), cue: b("Move sideways to keep the ball slightly ahead.", "側身移動，讓球保持在前方。"), say: b("Use small side steps to line up under the lob while keeping it in front.", "用小側步調整到球下方，讓球留在身體稍前方。"), film: "The player takes small side steps back, still side-on, arm still pointing up, chin over the right shoulder, knees only slightly bent. The ball reaches the top of its flight.", secs: 4, at: 1.55, view: "side" },
      { title: b("Reach high", "高點擊球"), cue: b("Reach up with a short overhead swing.", "向上伸展，短揮拍擊球。"), say: b("Use a compact swing to meet the ball high and just ahead of your head.", "用簡短的揮拍動作，在頭頂稍前方的高點擊球。"), film: "Slow motion. The racquet makes a small loop, without dropping deep behind the back, and swings up. The arm is stretched when the strings meet the falling ball, slightly in front.", secs: 5, at: 2, view: "side" },
      { title: b("Recover", "回復平衡"), cue: b("Finish across your body and steady your feet.", "球拍收向身體另一側，站穩腳步。"), say: b("Let the racquet come down naturally as your weight moves forward.", "重心向前移動，球拍順勢揮下。"), film: "The racquet comes down and across to the left side of the body, arm relaxed, player balanced and facing the net.", secs: 3, at: 2.6, view: "back" },
    ],
    mistake: { wrong: b("You face the net and drift backward under the ball.", "一直正對球網往後退，球跑到頭後方。"), fix: b("Turn sideways early so you can adjust with side steps.", "及早側身，用側步調整位置。") },
    drill: b("Ask for five easy lobs. Turn and point, then let each ball bounce. Check that it lands in front of you.", "請同伴拋五顆高球。側身指向球，讓它落地，看看落點是否在身前。"),
    extra: "Use the hammer (continental) grip, as for serves and volleys. It is like a serve with a much shorter backswing. Move as soon as the ball goes up.",
    sources: ["https://www.playyourcourt.com/news/how-to-hit-a-beginner-overhead/", "https://www.tennis.com/news/articles/master-every-stroke-overhead", "https://us.humankinetics.com/blogs/excerpt/how-to-execute-a-perfect-overhead-smash"],
    next: ["volley", "serve", "doubles-positions"],
  },
  {
    id: "topspin",
    title: b("Topspin forehand", "正拍上旋球"),
    goal: b("How does a forehand create topspin?", "怎麼用正拍打出上旋？"),
    asks: "How do I get topspin on my forehand? How do I hit hard and still keep it in?",
    scene: "topspin",
    view: "side",
    steps: [
      { title: b("Prepare", "準備"), cue: b("Turn early and relax your hitting hand.", "及早轉身，放鬆持拍手。"), say: b("Start with your usual forehand turn and keep the arm free to swing.", "像平常打正拍一樣轉身，手臂保持放鬆。"), film: "Side view, full body. The player turns side-on as for a normal forehand. Close-up of the hand: fingers relaxed on the handle, not squeezing.", secs: 4, at: 0.95, view: "side" },
      { title: b("Get below", "降到球下方"), cue: b("Bend your knees and lower the racquet head.", "屈膝，讓拍頭降到球下方。"), say: b("Watch the head of the racquet drop below the height of contact.", "注意拍頭如何降到擊球點下方。"), film: "The knees bend and the racquet head sinks clearly below the hand and below the height of the coming ball. A thin line shows the ball's height above the racquet.", secs: 4, at: 1.38, view: "side" },
      { title: b("Brush up", "向上摩擦"), cue: b("Swing forward and up the back of the ball.", "向前上方揮拍，摩擦球的背面。"), say: b("Trace the rising path through contact. The strings brush up as they drive the ball forward.", "沿著上升的揮拍路徑看，拍線一邊往上摩擦，一邊把球送向前。"), film: "Slow motion. The racquet rises steeply through contact, in front of the body at about waist height. The strings brush up the back of the ball and the ball spins forward, top over bottom.", secs: 5, at: 1.75, view: "side" },
      { title: b("Finish high", "高處收拍"), cue: b("Let the racquet rise over your opposite shoulder.", "球拍順勢往另一側肩膀上方收。"), say: b("Follow the upward swing through to a relaxed finish across your body.", "順著向上的揮拍動作，在身體另一側放鬆收拍。"), film: "The racquet ends over the left shoulder. Then a wide view: the ball clears the net by four to six feet and drops inside the far baseline.", secs: 4, at: 2.5, view: "side" },
    ],
    mistake: { wrong: b("Your racquet travels straight across at one height.", "球拍從頭到尾都在同一高度平揮。"), fix: b("Start below the ball so the strings rise through contact.", "拍頭從球的下方開始，擊球時拍面往上走。") },
    drill: b("Drop-feed six forehands from the service line. Aim above the net and see how many dip into the opposite service box.", "站在發球線自己落球，打六個正拍。瞄準球網上方，看看有幾球下墜到對面發球區。"),
    extra: "Learn the basic forehand first; topspin is the same swing from lower down. You don't have to change your grip to start. Topspin gives more room over the net and more control when you swing harder.",
    sources: ["https://playyourcourt.com/news/?p=10514", "https://topspinpro.com/blog/common-topspin-forehand-mistakes-whats-holding-you-back/", "https://www.tennis.com/news/articles/tip-take-it-from-the-bottom-for-topspin", "https://tennis.com/news/articles/trouble-with-topspin"],
    next: ["forehand", "shots-long-or-net", "keep-a-rally"],
  },
  {
    id: "slice",
    title: b("Backhand slice", "反拍切球"),
    goal: b("How do I keep a backhand slice low?", "反拍切球怎麼打得低？"),
    asks: "How do I hit a slice? How do I keep the ball low? Why does my slice float or sit up?",
    scene: "slice",
    view: "left",
    steps: [
      { title: b("Start high", "高引拍"), cue: b("Turn with the racquet head above the ball.", "轉肩，拍頭保持在來球上方。"), say: b("Support the racquet at the throat with your free hand as you turn.", "轉身時，用另一隻手托住拍喉。"), film: "Side view from the player's left. Hammer (continental) grip. Shoulders turn fully, the free hand holds the throat of the racquet, and the racquet head sits above shoulder height behind the player with the strings tilted slightly up.", secs: 4, at: 0.95, view: "left" },
      { title: b("Step forward", "向前踏步"), cue: b("Step toward the target with your shoulders sideways.", "保持側身，朝目標踏出一步。"), say: b("Set your front foot and leave room to extend the hitting arm.", "踩穩前腳，留出持拍手向前伸展的空間。"), film: "The front (right) foot steps in toward the net at an angle and weight moves onto it. The racquet is still high.", secs: 3, at: 1.35, view: "left" },
      { title: b("Glide through", "向前送拍"), cue: b("Swing forward with a gentle downward angle.", "向前送拍，路徑略微向下。"), say: b("Let the strings travel forward and slightly down through contact to create backspin.", "擊球時拍線向前、略往下移動，讓球產生下旋。"), film: "Slow motion then freeze. The racquet travels mostly forward and only slightly down. Strings, tilted slightly up, meet the ball at about waist height, just ahead of the front foot. The ball leaves low with backspin.", secs: 5, at: 1.75, view: "left" },
      { title: b("Extend", "伸展"), cue: b("Reach forward as your free arm moves back.", "持拍手前伸，另一隻手向後展開。"), say: b("Let your arms move apart to help you stay balanced through the finish.", "雙臂往相反方向展開，幫助收拍時保持平衡。"), film: "The hitting hand finishes about shoulder high, reaching toward the target with the strings open. The free arm stretches out behind. The chest has not turned to face the net.", secs: 4, at: 2.5, view: "left" },
    ],
    mistake: { wrong: b("You chop straight down and the ball floats up.", "直直往下砍，球反而飄高。"), fix: b("Send the racquet farther forward than down.", "讓球拍向前延伸的距離比向下多。") },
    drill: b("Trade five gentle slices from the service lines. Watch how low the ball stays after its first bounce.", "兩人各站在發球線，輕鬆互切五球。觀察球第一次落地後彈得有多低。"),
    extra: "Use the hammer (continental) grip, as for volleys. A slice stays low and slower: good for changing pace, for a ball you have to stretch for, or for coming to the net.",
    sources: ["https://www.active.com/tennis/Articles/How-to-Hit-a-Slice-Backhand", "https://www.tennisnation.com/free-lessons/technique/5-steps-to-hitting-a-tennis-slice-backhand", "https://www.tennis.com/news/articles/master-every-stroke-one-handed-slice"],
    next: ["backhand", "volley", "keep-a-rally"],
  },
];

export const sessionOf = (id: string) => SESSIONS.find((s) => s.id === id);

/** What the assistant reads. Short, so it can pick one cue. */
export const sessionAnswer = (s: Session) =>
  [
    s.scene ? "The card opens our own 3D lesson, which the visitor can turn and slow down." : "The card opens our step-by-step lesson.",
    `Steps: ${s.steps.map((x) => `${x.title.en}: ${x.cue.en}`).join(" ")}`,
    `Common mistake: ${s.mistake.wrong.en} Fix: ${s.mistake.fix.en}`,
    `Practice: ${s.drill.en}`,
    s.extra,
  ].filter(Boolean).join(" ");
