import type { ArtName } from "@/lib/guideCards";
import type { Lang } from "@/lib/i18n";

// Our own drawings for the chat cards, on one 320x180 canvas. They carry the
// main point by themselves, so keep words to labels.

const INK = "#153b2d", GREEN = "#095e42", LIME = "#def783", PALE = "#e5edde", MUTED = "#52665c", BALL = "#d9ee4f";

const Label = ({ x, y, children, size = 13, bold, fill = INK, anchor = "middle" }: {
  x: number; y: number; children: React.ReactNode; size?: number; bold?: boolean; fill?: string; anchor?: "start" | "middle" | "end";
}) => (
  <text x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 500} fill={fill} textAnchor={anchor}>{children}</text>
);

function Racquet({ x, y, rx, on }: { x: number; y: number; rx: number; on: boolean }) {
  const ry = rx * 1.28;
  const lines = [-0.6, -0.3, 0, 0.3, 0.6];
  return (
    <g opacity={on ? 1 : 0.3}>
      {lines.map((n) => {
        const h = ry * Math.sqrt(1 - n * n), w = rx * Math.sqrt(1 - n * n);
        return (
          <g key={n} stroke={MUTED} strokeWidth="1">
            <line x1={x + n * rx} x2={x + n * rx} y1={y - h} y2={y + h} />
            <line x1={x - w} x2={x + w} y1={y + n * ry} y2={y + n * ry} />
          </g>
        );
      })}
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={on ? LIME : "none"} fillOpacity=".45" stroke={GREEN} strokeWidth="5" />
      <path d={`M${x - rx * 0.45} ${y + ry * 0.9}L${x} ${y + ry + 18}L${x + rx * 0.45} ${y + ry * 0.9}`} fill="none" stroke={GREEN} strokeWidth="4" />
      <rect x={x - 5} y={y + ry + 14} width="10" height="36" rx="3" fill={INK} />
    </g>
  );
}

function Racquets({ pick, zh }: { pick: 0 | 1 | 2; zh: boolean }) {
  const all = [
    { rx: 38, size: "105–115", who: zh ? "初學" : "Beginner" },
    { rx: 33, size: "98–105", who: zh ? "中級" : "Intermediate" },
    { rx: 28, size: "90–98", who: zh ? "進階" : "Advanced" },
  ];
  return all.map((r, i) => (
    <g key={i}>
      <Racquet x={62 + i * 98} y={58} rx={r.rx * 0.92} on={i === pick} />
      <Label x={62 + i * 98} y={164} bold={i === pick} fill={i === pick ? INK : MUTED}>{r.who}</Label>
      <Label x={62 + i * 98} y={177} size={11} fill={MUTED}>{r.size}</Label>
    </g>
  ));
}

function Overgrip() {
  // A handle at four stages. The band shows how far the wrap has gone.
  const stage = (i: number, turns: number, extra: React.ReactNode) => {
    const x = 24 + i * 76;
    return (
      <g key={i}>
        <rect x={x} y="14" width="34" height="126" rx="4" fill="#b9c8bd" />
        <rect x={x - 4} y="134" width="42" height="12" rx="4" fill={INK} />
        {Array.from({ length: turns }, (_, k) => (
          <path key={k} d={`M${x} ${134 - k * 17}l34 -12v-19l-34 12z`} fill={k % 2 ? "#f4fbd3" : LIME} stroke={GREEN} strokeWidth="1.5" />
        ))}
        {extra}
        <circle cx={x + 17} cy="165" r="11" fill={GREEN} />
        <Label x={x + 17} y={169.5} bold fill="white">{i + 1}</Label>
      </g>
    );
  };
  return (
    <>
      {stage(0, 1, <path d="M58 104l16 -8v17l-16 7z" fill={LIME} stroke={GREEN} strokeWidth="1.5" />)}
      {stage(1, 4, <path d="M150 104v-52m-7 9l7 -10l7 10" fill="none" stroke={GREEN} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />)}
      {stage(2, 6, (
        <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
          <path d="M204 34l20 -14M204 20l20 14" /><circle cx="228" cy="17" r="4" /><circle cx="228" cy="37" r="4" />
        </g>
      ))}
      {stage(3, 6, <rect x="249" y="16" width="40" height="15" rx="2" fill={INK} />)}
    </>
  );
}

function GripSize({ zh }: { zh: boolean }) {
  return (
    <>
      <g fill="#f1cfae" stroke="#b98a62" strokeWidth="2">
        {[[104, 42], [128, 26], [152, 34], [176, 54]].map(([x, y]) => <rect key={x} x={x} y={y} width="22" height={112 - y} rx="11" />)}
        <path d="M104 96h94v40q0 34 -34 34h-26q-34 0 -34 -34z" />
        <path d="M106 142q-30 -10 -42 -40q8 -12 20 0l22 22z" />
      </g>
      <path d="M112 128q40 -14 78 2" fill="none" stroke="#b98a62" strokeWidth="2.5" />
      <path d="M163 124V34M155 34h16M155 124h16" stroke={GREEN} strokeWidth="4" strokeLinecap="round" />
      <path d="M176 76h38" stroke={GREEN} strokeWidth="2" strokeDasharray="4 4" />
      <rect x="214" y="58" width="92" height="36" rx="8" fill={LIME} />
      <Label x={260} y={81} bold size={14}>{zh ? "你的尺寸" : "Your size"}</Label>
    </>
  );
}

function Strings({ zh }: { zh: boolean }) {
  const kinds = zh
    ? [["天然腸線", "貴"], ["多股線", "舒適"], ["合成腸線", "初學首選"], ["聚酯線", "快速揮拍"]]
    : [["Natural gut", "Pricey"], ["Multi", "Comfort"], ["Synthetic", "Start here"], ["Polyester", "Fast swings"]];
  return (
    <>
      <defs><linearGradient id="soft"><stop stopColor={LIME} /><stop offset="1" stopColor={GREEN} /></linearGradient></defs>
      <Label x={20} y={30} anchor="start" bold>{zh ? "柔軟" : "Softer"}</Label>
      <Label x={300} y={30} anchor="end" bold>{zh ? "偏硬" : "Firmer"}</Label>
      <rect x="20" y="42" width="280" height="16" rx="8" fill="url(#soft)" />
      {kinds.map(([name, why], i) => {
        const x = 47 + i * 75, on = i === 2;
        return (
          <g key={name}>
            <circle cx={x} cy="50" r="12" fill="white" stroke={INK} strokeWidth="3" />
            <rect x={x - 35} y="84" width="70" height="66" rx="8" fill={on ? LIME : PALE} />
            <Label x={x} y={112} size={12} bold>{name}</Label>
            <Label x={x} y={132} size={11} fill={MUTED}>{why}</Label>
          </g>
        );
      })}
    </>
  );
}

function Tension({ zh }: { zh: boolean }) {
  return (
    <>
      <path d="M60 140a100 100 0 0 1 70 -95" fill="none" stroke={LIME} strokeWidth="26" />
      <path d="M130 45a100 100 0 0 1 60 0" fill="none" stroke={BALL} strokeWidth="26" />
      <path d="M190 45a100 100 0 0 1 70 95" fill="none" stroke={GREEN} strokeWidth="26" />
      <path d="M160 142V70" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <circle cx="160" cy="142" r="11" fill={INK} />
      <Label x={160} y={20} bold>{zh ? "從中間開始" : "Start here"}</Label>
      <Label x={60} y={170} bold>{zh ? "低：力量" : "Lower: power"}</Label>
      <Label x={256} y={170} bold>{zh ? "高：控球" : "Higher: control"}</Label>
    </>
  );
}

function Restring({ zh }: { zh: boolean }) {
  const box = (x: number, n: number, total: number, cols: number, label: string) => (
    <>
      <rect x={x} y="28" width="118" height="100" rx="10" fill={PALE} />
      {Array.from({ length: total }, (_, i) => (
        <circle key={i} cx={x + 59 + ((i % cols) - (Math.min(cols, total) - 1) / 2) * 25} cy={62 + Math.floor(i / cols) * 30} r="10"
          fill={i < n ? GREEN : "white"} stroke={GREEN} strokeWidth="2" />
      ))}
      <Label x={x + 59} y={154} bold>{label}</Label>
    </>
  );
  return (
    <>
      {box(18, 3, 7, 4, zh ? "每週打 3 次" : "Play 3× a week")}
      <Label x={160} y={88} size={30} bold fill={GREEN}>=</Label>
      {box(184, 3, 3, 3, zh ? "每年換 3 次" : "Restring 3× a year")}
    </>
  );
}

function Scoring({ zh }: { zh: boolean }) {
  return ["0", "15", "30", "40", zh ? "勝" : "Win"].map((s, i) => (
    <g key={s}>
      <rect x={14 + i * 60} y={112 - i * 22} width="52" height={34 + i * 22} rx="6" fill={i === 4 ? GREEN : i === 3 ? BALL : LIME} />
      <Label x={40 + i * 60} y={136 - i * 22} size={18} bold fill={i === 4 ? "white" : INK}>{s}</Label>
      <Label x={40 + i * 60} y={166} size={11} fill={MUTED}>{i ? (zh ? `第 ${i} 分` : `${i} pt${i > 1 ? "s" : ""}`) : (zh ? "開始" : "Love")}</Label>
    </g>
  ));
}

function Line({ zh }: { zh: boolean }) {
  return (
    <>
      <rect x="0" y="0" width="186" height="180" fill={GREEN} />
      <rect x="186" y="0" width="134" height="180" fill="#7fae95" />
      <rect x="180" y="0" width="12" height="180" fill="white" />
      <circle cx="205" cy="60" r="17" fill={BALL} stroke={INK} strokeWidth="2" />
      <Label x={130} y={67} size={20} bold fill="white">{zh ? "界內" : "IN"}</Label>
      <circle cx="222" cy="132" r="17" fill={BALL} stroke={INK} strokeWidth="2" />
      <Label x={274} y={139} size={20} bold>{zh ? "界外" : "OUT"}</Label>
    </>
  );
}

function Levels({ zh }: { zh: boolean }) {
  const rows = zh
    ? [["2.5", "能慢速來回"], ["3.0", "中速球穩定"], ["3.5", "能控制方向"], ["4.0", "有深度、正反拍可靠"], ["4.5+", "有力量與旋轉"]]
    : [["2.5", "Slow rallies"], ["3.0", "Steady at medium pace"], ["3.5", "Can aim it"], ["4.0", "Deep, both sides"], ["4.5+", "Power and spin"]];
  return rows.map(([n, what], i) => (
    <g key={n}>
      <rect x="14" y={8 + i * 34} width={132 + i * 40} height="28" rx="6" fill={i === 4 ? GREEN : LIME} fillOpacity={i === 4 ? 1 : 0.45 + i * 0.15} />
      <Label x={24} y={27 + i * 34} anchor="start" bold fill={i === 4 ? "white" : INK}>{n}</Label>
      <Label x={62} y={27 + i * 34} anchor="start" size={12} fill={i === 4 ? "white" : INK}>{what}</Label>
    </g>
  ));
}

function Doubles({ zh }: { zh: boolean }) {
  const who = (x: number, y: number, name: string, us: boolean) => (
    <g key={name}>
      <circle cx={x} cy={y} r="11" fill={us ? LIME : "white"} stroke={INK} strokeWidth="2.5" />
      <Label x={x} y={y + 26} size={12} bold fill="white">{name}</Label>
    </g>
  );
  return (
    <>
      <rect width="320" height="180" fill={GREEN} />
      <g fill="none" stroke="white" strokeWidth="2">
        <rect x="22" y="14" width="276" height="152" /><path d="M22 32h276M22 148h276M92 32v116M228 32v116M92 90h136" />
      </g>
      <path d="M160 6v168" stroke="white" strokeWidth="4" strokeDasharray="3 3" />
      {who(36, 112, zh ? "發球" : "Server", true)}
      {who(128, 54, zh ? "網前" : "Net", true)}
      {who(284, 52, zh ? "接發" : "Return", false)}
      {who(230, 112, zh ? "搭檔" : "Partner", false)}
    </>
  );
}

function Stringer() {
  return (
    <>
      <g transform="translate(-14 28) rotate(-24 160 80)"><Racquet x={160} y={66} rx={50} on /></g>
      <path d="M196 74C236 40 250 92 292 58" fill="none" stroke={BALL} strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

function Lesson() {
  const person = (x: number, color: string, size: number, arm: string) => (
    <g>
      <circle cx={x} cy={150 - size} r="14" fill="#f1cfae" />
      <path d={`M${x} ${168 - size}v${size * 0.42}M${x} ${168 - size + size * 0.42}l-14 ${size * 0.4}M${x} ${168 - size + size * 0.42}l14 ${size * 0.4}`} stroke={color} strokeWidth="13" strokeLinecap="round" fill="none" />
      <path d={arm} stroke={color} strokeWidth="9" strokeLinecap="round" fill="none" />
    </g>
  );
  return (
    <>
      <rect y="150" width="320" height="30" fill={GREEN} />
      <path d="M0 158h320" stroke="white" strokeWidth="3" />
      {person(84, INK, 104, "M84 74l34 -12")}
      {person(214, GREEN, 92, "M214 86l30 -10")}
      <ellipse cx="266" cy="58" rx="16" ry="20" fill={LIME} stroke={INK} strokeWidth="4" />
      <path d="M245 76l10 -6" stroke={INK} strokeWidth="5" />
      <circle cx="156" cy="52" r="9" fill={BALL} stroke={INK} strokeWidth="2" />
    </>
  );
}

function Checklist({ items }: { items: string[] }) {
  return (
    <>
      <rect x="54" y="14" width="212" height="154" rx="10" fill="white" stroke={INK} strokeWidth="4" />
      <rect x="124" y="4" width="72" height="22" rx="6" fill={INK} />
      {items.map((q, i) => (
        <g key={q}>
          <rect x="70" y={42 + i * 40} width="28" height="28" rx="6" fill={LIME} />
          <path d={`M76 ${56 + i * 40}l6 7l11 -14`} fill="none" stroke={GREEN} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <Label x={110} y={62 + i * 40} anchor="start" size={16} bold>{q}</Label>
        </g>
      ))}
    </>
  );
}

function GroupPrivate({ zh }: { zh: boolean }) {
  const person = (x: number, y: number, fill: string) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r="10" fill={fill} stroke={INK} strokeWidth="2" />
      <path d={`M${x - 15} ${y + 34}a15 20 0 0 1 30 0z`} fill={fill} stroke={INK} strokeWidth="2" />
    </g>
  );
  const half = (x: number, name: string, why: string) => (
    <>
      <Label x={x} y={136} size={17} bold>{name}</Label>
      <Label x={x} y={158} fill={MUTED}>{why}</Label>
    </>
  );
  return (
    <>
      <rect width="160" height="180" fill={PALE} />
      {person(80, 22, GREEN)}{[32, 64, 96, 128].map((x) => person(x, 76, LIME))}
      {person(208, 50, GREEN)}{person(272, 50, LIME)}
      {half(80, zh ? "團體課" : "Group", zh ? "便宜、認識球友" : "Cheaper, social")}
      {half(240, zh ? "私人課" : "Private", zh ? "專心改善" : "All about you")}
    </>
  );
}

function KidsBalls({ zh }: { zh: boolean }) {
  return [["#e5533d", 34, "5–8", zh ? "紅球" : "Red"], ["#f39a2b", 29, "9–10", zh ? "橘球" : "Orange"], ["#5fb04c", 24, "11–12", zh ? "綠球" : "Green"]].map(([color, r, age, name], i) => {
    const x = 58 + i * 102;
    return (
      <g key={name}>
        <circle cx={x} cy="58" r={r} fill={BALL} stroke={INK} strokeWidth="2" />
        <circle cx={x} cy="58" r={Number(r) * 0.45} fill={String(color)} />
        <Label x={x} y={122} size={17} bold>{name}</Label>
        <Label x={x} y={146} fill={MUTED}>{zh ? `${age} 歲` : `Ages ${age}`}</Label>
      </g>
    );
  });
}

function Tiebreak({ zh }: { zh: boolean }) {
  return (
    <>
      <Label x={160} y={34} size={15} bold>{zh ? "每一分由誰發球" : "Who serves each point"}</Label>
      {["A", "B", "B", "A", "A", "B", "B"].map((who, i) => (
        <g key={i}>
          <circle cx={34 + i * 42} cy="86" r="18" fill={who === "A" ? GREEN : LIME} stroke={INK} strokeWidth="2" />
          <Label x={34 + i * 42} y={92} size={17} bold fill={who === "A" ? "white" : INK}>{who}</Label>
          <Label x={34 + i * 42} y={126} fill={MUTED}>{i + 1}</Label>
        </g>
      ))}
      <Label x={160} y={160} bold>{zh ? "下一盤由 B 先發" : "B serves first next set"}</Label>
    </>
  );
}

function Bring({ zh }: { zh: boolean }) {
  return (
    <>
      <rect x="48" y="50" width="34" height="74" rx="9" fill={LIME} stroke={INK} strokeWidth="3" /><rect x="56" y="34" width="18" height="16" rx="3" fill={INK} />
      <path d="M124 84q18 12 32 -14l12 6q10 26 34 30v18h-78z" fill="white" stroke={INK} strokeWidth="3" strokeLinejoin="round" /><path d="M122 124h82" stroke={GREEN} strokeWidth="7" />
      <g transform="translate(22 14) scale(.86)"><Racquet x={276} y={44} rx={28} on /></g>
      {(zh ? ["水", "運動鞋", "球拍（可先借）"] : ["Water", "Sneakers", "Borrow one"]).map((w, i) => <Label key={w} x={[65, 163, 260][i]} y={156} bold>{w}</Label>)}
    </>
  );
}

function AnyAge() {
  return ["30+", "45+", "60+"].map((age, i) => (
    <g key={age}>
      <circle cx={62 + i * 98} cy="84" r="38" fill={LIME} stroke={INK} strokeWidth="3" />
      <Label x={62 + i * 98} y={92} size={23} bold>{age}</Label>
      <path d={`M${50 + i * 98} 146l9 9l17 -20`} fill="none" stroke={GREEN} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ));
}

function Recycle() {
  return (
    <>
      <path d="M106 88h108l-12 78h-84z" fill={GREEN} /><rect x="98" y="78" width="124" height="16" rx="5" fill={INK} />
      {[[126, 40], [162, 24], [194, 48]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="16" fill={BALL} stroke={INK} strokeWidth="2" />)}
      <path d="M160 108v34m-13 -12l13 13l13 -13" fill="none" stroke={LIME} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

function Winter() {
  return (
    <>
      <rect width="320" height="180" fill="#dce9ee" />
      <path d="M58 164V84q102 -74 204 0v80z" fill="white" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <rect x="78" y="104" width="164" height="58" fill={GREEN} />
      <path d="M88 114h144v40H88zM160 104v58" fill="none" stroke="white" strokeWidth="2.5" />
      <circle cx="196" cy="128" r="8" fill={BALL} />
      {[[28, 40], [70, 22], [292, 34], [250, 16], [30, 112], [294, 104]].map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x - 8} ${y}h16M${x - 4} ${y - 7}l8 14M${x + 4} ${y - 7}l-8 14`} stroke={MUTED} strokeWidth="2.5" strokeLinecap="round" />
      ))}
    </>
  );
}

function Free({ zh }: { zh: boolean }) {
  return (
    <>
      <circle cx="160" cy="84" r="66" fill={BALL} stroke={INK} strokeWidth="4" />
      <path d="M106 48q34 36 0 74M214 48q-34 36 0 74" fill="none" stroke="white" strokeWidth="6" />
      <Label x={160} y={100} size={44} bold>$0</Label>
      <Label x={160} y={172} bold>{zh ? "帶運動鞋來就好" : "Just bring tennis shoes"}</Label>
    </>
  );
}

function Cost({ zh }: { zh: boolean }) {
  const rows = zh
    ? [["$0", "社區免費課"], ["$210", "六週初學班"], ["$140", "一小時私人課"]]
    : [["$0", "Free community session"], ["$210", "Six-week beginner class"], ["$140", "One private hour"]];
  return rows.map(([price, what], i) => (
    <g key={price}>
      <rect x="14" y={14 + i * 52} width="292" height="44" rx="8" fill={i ? PALE : LIME} />
      <Label x={28} y={44 + i * 52} size={22} bold anchor="start">{price}</Label>
      <Label x={108} y={42 + i * 52} size={15} anchor="start">{what}</Label>
    </g>
  ));
}

function Week({ zh }: { zh: boolean }) {
  const days = zh ? ["一", "二", "三", "四", "五", "六", "日"] : ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <>
      {days.map((d, i) => {
        const on = i === 1 || i === 5;
        return (
          <g key={i}>
            <rect x={12 + i * 43} y="46" width="38" height="62" rx="8" fill={on ? GREEN : "white"} stroke={GREEN} strokeWidth="2" />
            <Label x={31 + i * 43} y={70} bold fill={on ? "white" : MUTED}>{d}</Label>
            {on && <circle cx={31 + i * 43} cy="90" r="9" fill={BALL} />}
          </g>
        );
      })}
      <Label x={74} y={134} bold>{zh ? "上課" : "Lesson"}</Label>
      <Label x={246} y={134} bold>{zh ? "練習" : "Practice"}</Label>
    </>
  );
}

function BallTypes({ zh }: { zh: boolean }) {
  const kinds = zh
    ? [["Extra Duty", "硬地球場"], ["綠點球", "剛學對打"], ["無壓球", "對牆練習"]]
    : [["Extra duty", "Hard courts"], ["Green dot", "First rallies"], ["Pressureless", "Wall practice"]];
  return kinds.map(([name, use], i) => {
    const x = 58 + i * 102;
    return (
      <g key={name}>
        <circle cx={x} cy="62" r="36" fill={BALL} stroke={INK} strokeWidth="2.5" />
        <path d={`M${x - 27} 40q20 22 0 44M${x + 27} 40q-20 22 0 44`} fill="none" stroke="white" strokeWidth="4" />
        {i === 1 && <circle cx={x} cy="62" r="9" fill="#5fb04c" />}
        <Label x={x} y={126} size={14} bold>{name}</Label>
        <Label x={x} y={147} size={12} fill={MUTED}>{use}</Label>
      </g>
    );
  });
}

function CourtSizes({ zh }: { zh: boolean }) {
  // To scale: a tennis court is 78 x 36 feet, a pickleball court 44 x 20.
  return (
    <>
      <rect x="12" y="36" width="180" height="83" fill={GREEN} /><path d="M102 36v83" stroke="white" strokeWidth="3" />
      <rect x="207" y="73" width="101" height="46" fill="#7fae95" /><path d="M257.5 73v46" stroke="white" strokeWidth="3" />
      <Label x={102} y={150} size={16} bold>{zh ? "網球" : "Tennis"}</Label>
      <Label x={257} y={150} size={16} bold>{zh ? "匹克球" : "Pickleball"}</Label>
    </>
  );
}

function PrivateOne() {
  return [[116, GREEN], [204, LIME]].map(([x, fill]) => (
    <g key={x} fill={String(fill)} stroke={INK} strokeWidth="4">
      <circle cx={x} cy="58" r="24" /><path d={`M${Number(x) - 38} 150a38 50 0 0 1 76 0z`} />
    </g>
  ));
}

function NetArc({ zh }: { zh: boolean }) {
  return (
    <>
      <path d="M0 150h320" stroke={GREEN} strokeWidth="6" />
      <path d="M160 150v-48" stroke={INK} strokeWidth="6" /><path d="M152 102h16" stroke={INK} strokeWidth="6" />
      <path d="M30 118q130 -150 262 26" fill="none" stroke={GREEN} strokeWidth="4" strokeDasharray="9 7" />
      <circle cx="160" cy="50" r="13" fill={BALL} stroke={INK} strokeWidth="2" />
      <path d="M30 124L148 122" stroke={MUTED} strokeWidth="3" strokeDasharray="5 6" />
      <circle cx="142" cy="122" r="9" fill="#e2553d" />
      <Label x={160} y={26} size={16} bold>{zh ? "打高：安全" : "High: safe"}</Label>
      <Label x={76} y={142} size={14}>{zh ? "打平：掛網" : "Flat: in the net"}</Label>
    </>
  );
}

function Cold({ zh }: { zh: boolean }) {
  const rows = zh ? [["乾燥", "可以打"], ["濕滑", "室內"], ["結冰", "室內"]] : [["Dry court", "Play"], ["Wet court", "Indoors"], ["Ice or frost", "Indoors"]];
  return (
    <>
      {[0, 60, 120].map((a) => <path key={a} d="M60 50v80M50 58l10 10l10 -10M50 122l10 -10l10 10" fill="none" stroke={GREEN} strokeWidth="5" strokeLinecap="round" transform={`rotate(${a} 60 90)`} />)}
      {rows.map(([what, go], i) => (
        <g key={what}>
          <Label x={116} y={47 + i * 50} size={15} anchor="start">{what}</Label>
          <rect x="222" y={25 + i * 50} width="86" height="34" rx="17" fill={i === 0 ? LIME : INK} />
          <Label x={265} y={47 + i * 50} size={14} bold fill={i === 0 ? INK : "white"}>{go}</Label>
        </g>
      ))}
    </>
  );
}

function Camp({ zh }: { zh: boolean }) {
  return (
    <>
      <path d="M0 156h320" stroke={GREEN} strokeWidth="6" />
      {(zh ? ["五", "六", "日"] : ["Fri", "Sat", "Sun"]).map((d, i) => (
        <g key={d}>
          <rect x={26 + i * 94} y="36" width="80" height="92" rx="10" fill="white" stroke={INK} strokeWidth="4" />
          <path d={`M${26 + i * 94} 64h80`} stroke={INK} strokeWidth="4" />
          <Label x={66 + i * 94} y={56} size={16} bold>{d}</Label>
          <circle cx={66 + i * 94} cy="96" r="18" fill={BALL} stroke={INK} strokeWidth="2" />
        </g>
      ))}
    </>
  );
}

/** Situations on the left, the answer in a pill on the right. */
function Rows({ rows, dark, heading }: { rows: string[][]; dark?: number; heading?: string }) {
  const top = heading ? 43 : 0;
  return (
    <>
      {heading && <Label x={14} y={33} size={16} anchor="start" bold>{heading}</Label>}
      {rows.map(([what, call], i) => (
        <g key={what}>
          <Label x={14} y={top + 33 + i * 43} size={14} anchor="start">{what}</Label>
          <rect x="222" y={top + 12 + i * 43} width="86" height="32" rx="16" fill={i === dark ? INK : LIME} />
          <Label x={265} y={top + 33 + i * 43} size={14} bold fill={i === dark ? "white" : INK}>{call}</Label>
        </g>
      ))}
    </>
  );
}

function Machine() {
  return (
    <>
      <path d="M0 156h320" stroke={GREEN} strokeWidth="6" />
      <path d="M34 52h92l-14 34h-64z" fill={PALE} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      {[56, 78, 100].map((x) => <circle key={x} cx={x} cy="46" r="11" fill={BALL} stroke={INK} strokeWidth="2" />)}
      <rect x="40" y="86" width="80" height="54" rx="6" fill={GREEN} stroke={INK} strokeWidth="4" />
      <circle cx="98" cy="110" r="13" fill={INK} /><circle cx="56" cy="146" r="9" fill={INK} /><circle cx="104" cy="146" r="9" fill={INK} />
      <path d="M118 104q78 -72 158 10" fill="none" stroke={MUTED} strokeWidth="3" strokeDasharray="7 7" />
      {[[166, 73], [222, 74], [276, 114]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="12" fill={BALL} stroke={INK} strokeWidth="2" />)}
    </>
  );
}

function Wheelchair() {
  return (
    <>
      <path d="M0 164h320" stroke={GREEN} strokeWidth="6" />
      <circle cx="146" cy="118" r="42" fill="none" stroke={INK} strokeWidth="7" /><circle cx="146" cy="118" r="5" fill={INK} /><circle cx="212" cy="150" r="10" fill="none" stroke={INK} strokeWidth="5" />
      <circle cx="146" cy="30" r="15" fill="#f1cfae" />
      <path d="M144 54v46h44l14 34" fill="none" stroke={GREEN} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M146 62l46 -6" stroke={GREEN} strokeWidth="10" strokeLinecap="round" />
      <path d="M192 56l18 -10" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="228" cy="36" rx="18" ry="23" transform="rotate(60 228 36)" fill={LIME} stroke={INK} strokeWidth="4" />
      <circle cx="282" cy="30" r="11" fill={BALL} stroke={INK} strokeWidth="2" />
    </>
  );
}

export default function GuideArt({ name, lang }: { name: ArtName; lang: Lang }) {
  const zh = lang === "zh";
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true" fontFamily="inherit">
      {name === "overgrip" && <Overgrip />}
      {name === "gripSize" && <GripSize zh={zh} />}
      {name === "racquetBig" && <Racquets pick={0} zh={zh} />}
      {name === "racquetMid" && <Racquets pick={1} zh={zh} />}
      {name === "racquetSmall" && <Racquets pick={2} zh={zh} />}
      {name === "strings" && <Strings zh={zh} />}
      {name === "tension" && <Tension zh={zh} />}
      {name === "restring" && <Restring zh={zh} />}
      {name === "scoring" && <Scoring zh={zh} />}
      {name === "line" && <Line zh={zh} />}
      {name === "levels" && <Levels zh={zh} />}
      {name === "coach" && <Checklist items={zh ? ["有證照嗎？", "教成人初學嗎？", "可以試上嗎？"] : ["Certified?", "Teaches adults?", "Trial lesson?"]} />}
      {name === "match" && <Checklist items={zh ? ["先打招呼", "發球前報分", "不確定就算界內"] : ["Say hello", "Call the score", "Unsure? It's in"]} />}
      {name === "usedRacquet" && <Checklist items={zh ? ["沒有裂痕", "拍框沒歪", "握把合手"] : ["No cracks", "Frame isn't bent", "Grip fits you"]} />}
      {name === "netArc" && <NetArc zh={zh} />}
      {name === "cold" && <Cold zh={zh} />}
      {name === "whosePoint" && (
        <Rows
          dark={3}
          rows={zh
            ? [["發球擦網，落在界內", "重發"], ["對打時球擦網過去", "繼續"], ["球碰到線", "界內"], ["你碰到球網", "失分"]]
            : [["Serve clips net, lands in", "Replay"], ["Rally ball clips net", "Play on"], ["Ball touches the line", "In"], ["You touch the net", "Lost"]]}
        />
      )}
      {name === "words" && (
        <Rows rows={zh ? [["Love", "零分"], ["Deuce", "40 平"], ["Ad-in", "發球方領先"], ["Let", "重發"]] : [["Love", "Zero"], ["Deuce", "40–40"], ["Ad-in", "Server up"], ["Let", "Replay"]]} />
      )}
      {name === "camp" && <Camp zh={zh} />}
      {name === "waiting" && (
        <Rows
          heading={zh ? "有人等候時可打多久" : "If others are waiting"}
          rows={zh ? [["Cambridge", "1 小時"], ["Wellesley", "2 小時"], ["其他球場", "看告示"]] : [["Cambridge", "1 hour"], ["Wellesley", "2 hours"], ["Other courts", "See sign"]]}
        />
      )}
      {name === "machine" && <Machine />}
      {name === "wheelchair" && <Wheelchair />}
      {name === "groupPrivate" && <GroupPrivate zh={zh} />}
      {name === "kidsBalls" && <KidsBalls zh={zh} />}
      {name === "tiebreak" && <Tiebreak zh={zh} />}
      {name === "bring" && <Bring zh={zh} />}
      {name === "anyAge" && <AnyAge />}
      {name === "recycle" && <Recycle />}
      {name === "winter" && <Winter />}
      {name === "free" && <Free zh={zh} />}
      {name === "cost" && <Cost zh={zh} />}
      {name === "week" && <Week zh={zh} />}
      {name === "ballTypes" && <BallTypes zh={zh} />}
      {name === "courtSizes" && <CourtSizes zh={zh} />}
      {name === "privateOne" && <PrivateOne />}
      {name === "stringer" && <Stringer />}
      {name === "lesson" && <Lesson />}
      {name === "doubles" && <Doubles zh={zh} />}
    </svg>
  );
}
