/* Little storefront dioramas for the road map: one Mizaj shop per milestone,
   with a hint of its city drawn behind it. All hand-built SVG, animated with CSS
   (the parent <li> gets the class "on" when it comes into view). */

const INK = "#141416";
const WALL = "#fbfaf7";
const LM = "#e3ded4";
const LMS = "#c3bcaf";
const BLUE = "#1428a0";
const G = 230; // ground line

export type StoreKind =
  | "parrys" | "tnagar" | "galada" | "cbe" | "madurai" | "trichy"
  | "chromepet" | "dubai" | "nellai" | "blr" | "salem" | "rspuram";

type Roof = "flat" | "arch" | "gable" | "glass";

const SIDE = "#d8d1c4";
const GLASS = "#dcd7cd";
const POT = "#c0704a";
const LEAF = "#6c8a66";
const LEAF2 = "#557250";

/* a tiny mannequin in a suit, standing on the window floor at (cx, base) */
function Mannequin({ cx, base, coat, shirt = WALL }: { cx: number; base: number; coat: string; shirt?: string }) {
  return (
    <g>
      <path d={`M${cx} ${base} V${base - 4}`} stroke={INK} strokeWidth="1" />
      <rect x={cx - 4} y={base - 1.5} width="8" height="1.5" fill={INK} />
      <circle cx={cx} cy={base - 26} r="2.6" fill="#e9e3d8" stroke={INK} strokeWidth=".6" />
      <path d={`M${cx - 6.5} ${base - 21} L${cx - 2} ${base - 22.5} L${cx + 2} ${base - 22.5} L${cx + 6.5} ${base - 21} L${cx + 7} ${base - 6} L${cx - 7} ${base - 6} Z`} fill={coat} />
      <path d={`M${cx - 2} ${base - 22.5} L${cx} ${base - 15} L${cx + 2} ${base - 22.5} Z`} fill={shirt} />
      <path d={`M${cx - 1} ${base - 21.5} L${cx} ${base - 20} L${cx + 1} ${base - 21.5} Z`} fill={coat === INK ? WALL : INK} />
      <path d={`M${cx} ${base - 15} V${base - 6}`} stroke={shirt} strokeWidth=".5" opacity=".7" />
      <circle cx={cx + 0.9} cy={base - 12} r=".6" fill={shirt} />
    </g>
  );
}

function Plant({ x, s = 1 }: { x: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${G}) scale(${s})`}>
      <path d="M-5 0 L-6 -9 H6 L5 0 Z" fill={POT} stroke={INK} strokeWidth=".8" />
      <path d="M0 -9 Q-9 -14 -7 -24 Q-1 -20 0 -9 Z" fill={LEAF} />
      <path d="M0 -9 Q8 -15 7 -26 Q0 -21 0 -9 Z" fill={LEAF2} />
      <path d="M0 -9 Q-2 -20 1 -30 Q4 -20 0 -9 Z" fill={LEAF} />
    </g>
  );
}

function Lamp({ x }: { x: number }) {
  return (
    <g className="lamp">
      <path d={`M${x} ${G} V${G - 74}`} stroke={INK} strokeWidth="2" />
      <path d={`M${x} ${G - 74} q0 -6 7 -6`} fill="none" stroke={INK} strokeWidth="2" />
      <path d={`M${x + 3} ${G - 80} h9 l-2 5 h-5 Z`} fill={INK} />
      <circle className="bulb" cx={x + 7.5} cy={G - 74} r="2.2" fill={GLASS} />
      <path className="beam" d={`M${x + 5} ${G - 74} L${x - 6} ${G} H${x + 21} L${x + 10} ${G - 74} Z`} fill="#ffe6a6" opacity="0" />
      <rect x={x - 3} y={G - 3} width="6" height="3" fill={INK} />
    </g>
  );
}

function Shop({ x, w, floors = 1, roof = "flat", badge }: { x: number; w: number; floors?: number; roof?: Roof; badge?: string }) {
  const h = 84 + 42 * (floors - 1);
  const y0 = G - h;
  const nWin = Math.max(2, Math.floor((w - 12) / 34));
  const gap = (w - nWin * 20) / (nWin + 1);
  const stripes = Math.ceil((w + 8) / 12);
  const dw = w * 0.5 - 12; // display window width
  const doorX = x + w * 0.6;
  const doorW = w * 0.28;
  return (
    <g className="shop">
      <ellipse cx={x + w / 2 + 6} cy={G} rx={w / 2 + 16} ry="3" fill="#000" opacity=".08" />
      {/* the side wall, for a little depth */}
      <path d={`M${x + w} ${y0} L${x + w + 10} ${y0 + 7} V${G} H${x + w} Z`} fill={SIDE} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      {roof === "gable" && (
        <g>
          <polygon points={`${x + w + 6},${y0} ${x + w / 2},${y0 - 28} ${x + w / 2 + 10},${y0 - 22} ${x + w + 16},${y0 + 6}`} fill="#0e1d78" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points={`${x - 6},${y0} ${x + w / 2},${y0 - 28} ${x + w + 6},${y0}`} fill={BLUE} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx={x + w / 2} cy={y0 - 11} r="5" fill={WALL} stroke={INK} strokeWidth="1.2" />
          <path d={`M${x + w / 2 - 5} ${y0 - 11} H${x + w / 2 + 5} M${x + w / 2} ${y0 - 16} V${y0 - 6}`} stroke={INK} strokeWidth=".8" />
        </g>
      )}
      {roof === "arch" && (
        <g>
          <path d={`M${x + w / 2 - 24} ${y0 - 9} Q${x + w / 2} ${y0 - 32} ${x + w / 2 + 24} ${y0 - 9}`} fill={WALL} stroke={INK} strokeWidth="1.6" />
          <path d={`M${x + w / 2 - 14} ${y0 - 10} Q${x + w / 2} ${y0 - 24} ${x + w / 2 + 14} ${y0 - 10}`} fill="none" stroke={INK} strokeWidth=".8" />
          <rect x={x - 3} y={y0 - 10} width={w + 6} height="10" fill={WALL} stroke={INK} strokeWidth="1.6" />
          {Array.from({ length: Math.floor(w / 10) }, (_, k) => <rect key={k} x={x + 2 + k * 10} y={y0 - 7} width="5" height="5" fill={SIDE} />)}
          <circle cx={x + w / 2} cy={y0 - 17} r="2.5" fill={BLUE} />
        </g>
      )}
      <rect x={x} y={y0} width={w} height={h} fill={WALL} stroke={INK} strokeWidth="1.6" />
      {roof === "flat" && (
        <g>
          <rect x={x - 4} y={y0 - 7} width={w + 8} height="7" fill={INK} />
          <rect x={x - 4} y={y0} width={w + 8} height="2" fill={BLUE} />
          <path d={`M${x + w + 4} ${y0 - 7} L${x + w + 14} ${y0} V${y0 + 2} H${x + w + 4} Z`} fill={INK} />
        </g>
      )}
      {roof === "glass" && (
        <g>
          <rect x={x - 4} y={y0 - 5} width={w + 8} height="5" fill={BLUE} />
          <path d={`M${x + w + 4} ${y0 - 5} L${x + w + 14} ${y0 + 2} V${y0 + 7} L${x + w + 4} ${y0} Z`} fill="#0e1d78" />
        </g>
      )}
      {/* upper floors */}
      {Array.from({ length: floors - 1 }, (_, f) =>
        roof === "glass" ? (
          <g key={f}>
            <rect className="win" x={x + 8} y={y0 + f * 42 + 8} width={w - 16} height="28" fill="#dfe3f0" stroke={INK} strokeWidth="1.2" />
            {Array.from({ length: Math.floor((w - 16) / 22) }, (_, k) => <path key={k} d={`M${x + 8 + (k + 1) * 22} ${y0 + f * 42 + 8} v28`} stroke={INK} strokeWidth=".7" />)}
            <path d={`M${x + 14} ${y0 + f * 42 + 32} l12 -20 M${x + 22} ${y0 + f * 42 + 32} l12 -20`} stroke="#fff" strokeWidth="1.4" opacity=".7" />
          </g>
        ) : (
          Array.from({ length: nWin }, (_, k) => {
            const wx = x + gap + k * (20 + gap);
            const wy = y0 + f * 42 + 10;
            const r = roof === "arch" ? 10 : 1;
            return (
              <g key={`${f}-${k}`}>
                <rect className="win" x={wx} y={wy} width="20" height="24" rx={r} fill={GLASS} stroke={INK} strokeWidth="1.2" />
                <path d={`M${wx + 10} ${wy + (r > 1 ? 2 : 0)} V${wy + 24} M${wx} ${wy + 13} H${wx + 20}`} stroke={INK} strokeWidth=".7" />
                <path d={`M${wx + 1.5} ${wy + (r > 1 ? 8 : 1.5)} q4 6 0 10 Z M${wx + 18.5} ${wy + (r > 1 ? 8 : 1.5)} q-4 6 0 10 Z`} fill={BLUE} opacity=".55" />
                <rect x={wx - 2} y={wy + 24} width="24" height="2.5" fill={INK} />
              </g>
            );
          })
        ),
      )}
      {/* sign, with two little spotlights */}
      <g className="sign">
        <path className="glow" d={`M${x + w * 0.3} ${G - 84} L${x + w * 0.22} ${G - 64} H${x + w * 0.42} Z M${x + w * 0.7} ${G - 84} L${x + w * 0.58} ${G - 64} H${x + w * 0.78} Z`} fill="#fff4c9" opacity="0" />
        <path d={`M${x + w * 0.3} ${G - 82} v-3 h3 M${x + w * 0.7} ${G - 82} v-3 h-3`} stroke={INK} strokeWidth="1.2" fill="none" />
        <rect x={x + w * 0.18} y={G - 79} width={w * 0.64} height="18" rx="1" fill={INK} />
        <path d={`M${x + w * 0.27 - 4} ${G - 74} l2.6 7 l1.4 -4 l1.4 4 l2.6 -7 l-2.6 1.6 l-1.4 -1.6 l-1.4 1.6 Z`} fill="#fff" />
        <text x={x + w * 0.54} y={G - 66.5} textAnchor="middle" fontSize="10" fontWeight="800" letterSpacing="3" fill="#fff">MIZAJ</text>
        {badge && (
          <g>
            <circle cx={x + w * 0.82} cy={G - 79} r="8" fill={BLUE} stroke={WALL} strokeWidth="1.5" />
            <text x={x + w * 0.82} y={G - 75.5} textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">{badge}</text>
          </g>
        )}
      </g>
      {/* awning */}
      <g className="awn">
        <rect x={x - 4} y={G - 46} width={w + 8} height="5" fill="#000" opacity=".1" />
        {Array.from({ length: stripes }, (_, k) => (
          <rect key={k} x={x - 4 + k * 12} y={G - 58} width={Math.min(12, x + w + 4 - (x - 4 + k * 12))} height="12" fill={k % 2 ? WALL : BLUE} />
        ))}
        {Array.from({ length: stripes }, (_, k) =>
          x - 4 + k * 12 + 6 <= x + w + 4 ? <path key={`c${k}`} d={`M${x - 4 + k * 12} ${G - 46} a6 6 0 0 0 12 0 Z`} fill={k % 2 ? WALL : BLUE} stroke={INK} strokeWidth=".8" /> : null,
        )}
        <rect x={x - 4} y={G - 58} width={w + 8} height="12" fill="none" stroke={INK} strokeWidth="1.4" />
        <path d={`M${x - 4} ${G - 58} H${x + w + 4}`} stroke={INK} strokeWidth="2.4" />
      </g>
      {/* display window with suits, and the glass door */}
      <rect className="win" x={x + 8} y={G - 36} width={dw} height="31" fill={GLASS} stroke={INK} strokeWidth="1.4" />
      <path className="glow" d={`M${x + 8 + dw * 0.3} ${G - 36} l-6 31 h12 Z M${x + 8 + dw * 0.75} ${G - 36} l-6 31 h12 Z`} fill="#fff" opacity="0" />
      <g className="suit">
        <Mannequin cx={x + 8 + dw * 0.3} base={G - 5} coat={BLUE} />
        {dw > 44 && <Mannequin cx={x + 8 + dw * 0.75} base={G - 5} coat={INK} />}
      </g>
      <path d={`M${x + 11} ${G - 33} l9 -0 M${x + 11} ${G - 30} l5 0`} stroke="#fff" strokeWidth="1.2" opacity=".8" />
      <rect x={doorX - 2} y={G - 42} width={doorW + 4} height="42" fill={INK} />
      <rect className="door" x={doorX} y={G - 40} width={doorW} height="35" fill="#2b3044" />
      <path d={`M${doorX + doorW / 2} ${G - 40} V${G - 5}`} stroke={INK} strokeWidth="1.2" />
      <path d={`M${doorX + 3} ${G - 12} l8 -22`} stroke="#fff" strokeWidth="1.2" opacity=".35" />
      <rect x={doorX + doorW / 2 - 4} y={G - 24} width="1.6" height="8" rx=".8" fill="#e9c77d" />
      <rect x={doorX + doorW / 2 + 2.4} y={G - 24} width="1.6" height="8" rx=".8" fill="#e9c77d" />
      <rect x={x - 2} y={G - 5} width={w + 4} height="5" fill="#cfc8bb" stroke={INK} strokeWidth="1" />
      <rect x={doorX - 4} y={G - 2.5} width={doorW + 8} height="2.5" fill={SIDE} stroke={INK} strokeWidth=".8" />
      <Plant x={x + w + 4} s={0.9} />
      <Plant x={doorX - 5} s={0.7} />
    </g>
  );
}

const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path className="cloud" transform={`translate(${x} ${y}) scale(${s})`} d="M0 14 Q0 4 10 5 Q14 -4 24 1 Q32 -2 34 7 Q42 8 40 14 Z" fill="#fff" stroke={LMS} strokeWidth="1" />
);

const lm = { fill: LM, stroke: LMS, strokeWidth: 1.2 };

function Landmark({ k }: { k: StoreKind }) {
  switch (k) {
    case "parrys":
      return (
        <g className="lm">
          <rect x="0" y="160" width="130" height="70" {...lm} />
          {[14, 44, 74, 104].map((a) => <path key={a} d={`M${a} 230 V196 Q${a + 9} 184 ${a + 18} 196 V230`} fill="#d6d0c4" />)}
          <rect x="38" y="70" width="48" height="160" {...lm} />
          <path d="M34 70 H90 L86 60 Q62 26 38 60 Z" {...lm} />
          <path d="M62 30 V12" stroke={LMS} strokeWidth="2" />
          <circle cx="62" cy="96" r="13" fill={WALL} stroke={LMS} strokeWidth="1.5" />
          <path className="hand" d="M62 96 V87 M62 96 H69" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
          <Cloud x={220} y={30} />
        </g>
      );
    case "tnagar":
      return (
        <g className="lm">
          <rect x="6" y="120" width="56" height="110" {...lm} />
          <rect x="262" y="100" width="56" height="130" {...lm} />
          <path d="M10 34 Q160 66 310 34" fill="none" stroke={INK} strokeWidth="1" />
          {Array.from({ length: 14 }, (_, i) => {
            const t = (i + 0.5) / 14;
            const x = 10 + 300 * t;
            const y = 34 + 32 * 2 * t * (1 - t) ;
            return <path key={i} className="flag" d={`M${x - 6} ${y} L${x + 6} ${y} L${x} ${y + 11} Z`} fill={i % 2 ? INK : BLUE} />;
          })}
        </g>
      );
    case "galada":
      return (
        <g className="lm">
          <rect x="150" y="70" width="170" height="160" {...lm} />
          {[96, 122, 148, 174].map((y) => <path key={y} d={`M160 ${y} H310`} stroke={LMS} strokeWidth="6" />)}
          <g className="plane">
            <path d="M0 10 L34 8 L46 0 L52 0 L46 9 L60 10 Q66 11 60 13 L46 14 L52 22 L46 22 L34 15 L0 14 L-6 10 Z" fill={INK} transform="translate(40 34)" />
          </g>
        </g>
      );
    case "cbe":
      return (
        <g className="lm">
          <circle cx="258" cy="56" r="18" fill="none" stroke={BLUE} strokeWidth="1.6" />
          <path d="M0 230 V150 Q60 80 125 138 Q180 60 245 124 Q290 92 320 130 V230 Z" {...lm} />
          <path d="M0 230 V188 Q80 140 160 182 Q240 150 320 178 V230 Z" fill="#d7d1c5" />
        </g>
      );
    case "madurai":
      return (
        <g className="lm">
          {Array.from({ length: 6 }, (_, i) => {
            const l = 190 + i * 8, r = 304 - i * 8, b = 230 - i * 24, t = b - 24;
            return (
              <g key={i}>
                <path d={`M${l} ${b} L${l + 4} ${t} H${r - 4} L${r} ${b} Z`} {...lm} />
                {Array.from({ length: Math.floor((r - l - 16) / 12) }, (_, j) => <circle key={j} cx={l + 12 + j * 12} cy={b - 12} r="2.2" fill={LMS} />)}
              </g>
            );
          })}
          <path d="M228 86 Q247 66 266 86 Z" {...lm} />
          {[234, 247, 260].map((x) => <path key={x} d={`M${x} 80 V66`} stroke={BLUE} strokeWidth="2" strokeLinecap="round" />)}
          <Cloud x={40} y={26} />
        </g>
      );
    case "trichy":
      return (
        <g className="lm">
          <path d="M150 230 Q140 150 188 116 Q226 88 266 112 Q312 146 316 230 Z" {...lm} />
          <path d="M196 230 L205 170 L214 140 L222 110" fill="none" stroke={LMS} strokeWidth="1.2" strokeDasharray="3 3" />
          <rect x="214" y="90" width="26" height="18" {...lm} />
          <path d="M218 90 L227 74 L236 90 Z" {...lm} />
          <path d="M227 74 V66" stroke={BLUE} strokeWidth="2" strokeLinecap="round" />
          <Cloud x={30} y={40} s={0.9} />
        </g>
      );
    case "chromepet":
      return (
        <g className="lm">
          <path d="M0 122 H320" stroke={LMS} strokeWidth="3" />
          {[30, 110, 190, 270].map((x) => <rect key={x} x={x} y="124" width="8" height="106" {...lm} />)}
          <g className="train">
            {[0, 74, 148].map((dx) => (
              <g key={dx} transform={`translate(${dx} 0)`}>
                <rect x="0" y="94" width="70" height="26" rx="3" fill={WALL} stroke={INK} strokeWidth="1.3" />
                <rect x="0" y="110" width="70" height="4" fill={BLUE} />
                {[6, 22, 38, 54].map((wx) => <rect key={wx} x={wx} y="99" width="10" height="8" fill="#dcd7cd" />)}
              </g>
            ))}
          </g>
        </g>
      );
    case "dubai":
      return (
        <g className="lm">
          <circle cx="60" cy="50" r="16" fill="none" stroke={BLUE} strokeWidth="1.6" />
          <rect x="196" y="128" width="28" height="102" {...lm} />
          <rect x="284" y="150" width="30" height="80" {...lm} />
          <path d="M252 16 L255 60 L259 100 L265 140 L271 182 L278 230 H226 L233 182 L239 140 L245 100 L249 60 Z" {...lm} />
        </g>
      );
    case "nellai":
      return (
        <g className="lm">
          {[{ x: 244, y: 74, s: 1 }, { x: 298, y: 104, s: 0.75 }].map((m, i) => (
            <g key={i}>
              <path d={`M${m.x - 2} 230 L${m.x - 1} ${m.y} H${m.x + 1} L${m.x + 2} 230 Z`} fill={LMS} />
              <g className="blades" style={{ transformOrigin: `${m.x}px ${m.y}px` }}>
                {[0, 120, 240].map((a) => (
                  <path key={a} d={`M${m.x} ${m.y} L${m.x - 3 * m.s} ${m.y - 34 * m.s} L${m.x + 1} ${m.y - 36 * m.s} Z`} fill={LM} stroke={LMS} strokeWidth="1" transform={`rotate(${a} ${m.x} ${m.y})`} />
                ))}
              </g>
              <circle cx={m.x} cy={m.y} r="3" fill={BLUE} />
            </g>
          ))}
          <g>
            <path d="M26 230 Q22 180 34 132" fill="none" stroke={LMS} strokeWidth="4" strokeLinecap="round" />
            {[-60, -20, 20, 60, 100].map((a) => <path key={a} d="M34 132 Q48 124 62 134" fill="none" stroke={LMS} strokeWidth="4" strokeLinecap="round" transform={`rotate(${a} 34 132)`} />)}
          </g>
        </g>
      );
    case "blr":
      return (
        <g className="lm">
          <rect x="160" y="142" width="160" height="88" {...lm} />
          {[172, 192, 212, 232, 252, 272, 292, 308].map((x) => <path key={x} d={`M${x} 156 V226`} stroke={LMS} strokeWidth="2" />)}
          <rect x="216" y="128" width="40" height="14" {...lm} />
          <path d="M214 128 Q236 88 258 128 Z" {...lm} />
          <path d="M236 98 V84" stroke={BLUE} strokeWidth="2" strokeLinecap="round" />
          <g>
            <path d="M148 230 V196" stroke={LMS} strokeWidth="3" />
            <circle cx="148" cy="186" r="14" fill={LM} stroke={LMS} />
            <circle cx="138" cy="196" r="10" fill={LM} stroke={LMS} />
            <circle cx="158" cy="196" r="10" fill={LM} stroke={LMS} />
          </g>
        </g>
      );
    case "salem":
      return (
        <g className="lm">
          <path d="M0 230 V170 Q70 120 150 160 Q230 110 320 150 V230 Z" fill="#dcd7cc" />
          <path d="M264 230 Q262 190 258 160" stroke="#a89f90" strokeWidth="6" fill="none" strokeLinecap="round" />
          <circle cx="258" cy="130" r="34" {...lm} />
          <circle cx="230" cy="148" r="20" {...lm} />
          <circle cx="288" cy="146" r="22" {...lm} />
          {[[240, 126], [266, 112], [280, 140], [250, 150], [228, 150], [296, 152]].map(([cx, cy], i) => (
            <ellipse key={i} className="mango" cx={cx} cy={cy} rx="4.5" ry="5.5" fill="#d9a441" />
          ))}
        </g>
      );
    case "rspuram":
      return (
        <g className="lm">
          <g className="spool">
            <ellipse cx="262" cy="96" rx="40" ry="10" {...lm} />
            <rect x="232" y="96" width="60" height="112" fill={BLUE} />
            {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M232 ${102 + i * 8} Q262 ${106 + i * 8} 292 ${102 + i * 8}`} stroke="#3a52c8" strokeWidth="1.4" fill="none" />)}
            <path d="M222 208 H302 L298 222 Q262 232 226 222 Z" {...lm} />
            <ellipse cx="262" cy="208" rx="40" ry="10" fill="none" stroke={LMS} />
          </g>
          <path className="thread" d="M232 132 C214 120 224 46 170 26 S78 14 52 44" fill="none" stroke={BLUE} strokeWidth="1.6" />
          <g transform="rotate(48 52 44)">
            <rect x="22" y="42.5" width="56" height="3" rx="1.5" fill={INK} />
            <ellipse cx="74" cy="44" rx="2.5" ry="1" fill={WALL} />
          </g>
        </g>
      );
  }
}

/* ---------------- the man: everyday clothes, or one of the Mizaj outfits ---------------- */
type Outfit = {
  name: string;
  coat?: string; // jacket colour; none = just the shirt / tee
  dark?: string; // shade of the coat for lapels and folds
  len?: "suit" | "long" | "asym"; // suit jacket, knee-length sherwani, or Indo-Western asymmetric hem
  collar?: "notch" | "shawl" | "mandarin";
  shirt?: string;
  neck?: "tie" | "bow";
  neckC?: string;
  vest?: string;
  pants: string;
  gold?: boolean; // embroidery dots
  safa?: string; // wedding turban colour
  stole?: string;
  sleeve?: "short";
  kurta?: string; // a long kurta under a short sleeveless jacket
  sleeveC?: string;
  glasses?: "sun" | "specs";
  bag?: "brief" | "suitcase";
  watch?: boolean;
};

export const PLAIN: Outfit = { name: "", shirt: "#a7acb3", pants: "#6b6f76", sleeve: "short" };

const SKIN = "#c89a78";
const SKIN2 = "#b98763";

/* model = the confident runway stance he takes when he steps out: weight on one leg, a hand in his pocket */
export function Person({ o, happy = false, model = false }: { o: Outfit; happy?: boolean; model?: boolean }) {
  const coat = o.coat;
  const dark = o.dark ?? coat ?? o.shirt!;
  const top = coat ?? o.shirt!;
  const hem = o.len === "long" ? 74 : o.len === "asym" ? 70 : coat ? 57 : 52;
  const armC = o.sleeve === "short" ? SKIN : (o.sleeveC ?? top);
  const shoe = INK;
  return (
    <g className="pp">
      <ellipse className="pp-shadow" cx={model && o.bag === "suitcase" ? 30 : 24} cy="93" rx={model && o.bag === "suitcase" ? 18 : 12} ry="2.6" fill="#000" opacity=".14" />
      {model && o.bag === "suitcase" && (
        <g>
          <path d="M28 53.6 L34.5 61" stroke="#4a4d55" strokeWidth="1.3" strokeLinecap="round" />
          <rect x="31" y="61" width="14" height="25" rx="2.4" fill={BLUE} stroke={INK} strokeWidth=".9" />
          <path d="M34.5 63.5 V83.5 M41.5 63.5 V83.5" stroke="#0e1d78" strokeWidth="1" />
          <path d="M36 70 l1.3 3.6 l.9 -2.2 l.9 2.2 l1.3 -3.6 l-1.3 .8 l-.9 -.8 l-.9 .8 Z" fill="#fff" />
          <circle cx="33.6" cy="87.4" r="1.5" fill={INK} />
          <circle cx="42.4" cy="87.4" r="1.5" fill={INK} />
        </g>
      )}
      <g className="pp-body">
        {model ? (
          <g className="arm arm-b">
            <path d="M23.4 30.5 L18.6 41.5 L21.6 50.5" fill="none" stroke={o.sleeveC ? "#e4ddd0" : dark} strokeWidth="5.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : (
          <g className="arm arm-b">
            <path d="M24 30 L22 52" stroke={o.sleeve === "short" ? SKIN2 : o.sleeveC ? "#e4ddd0" : dark} strokeWidth="5.4" strokeLinecap="round" />
            {o.sleeve === "short" && <path d="M24 30 L23.4 36" stroke={o.shirt} strokeWidth="6" strokeLinecap="round" />}
            <circle cx="22" cy="54" r="2.4" fill={SKIN2} />
          </g>
        )}
        <g className="leg leg-b">
          <path d="M23 54 L23 86" stroke={o.pants} strokeWidth="6.4" strokeLinecap="round" />
          <path d="M20 88 h9 a3 3 0 0 0 -3 -3 h-6 Z" fill={o.sleeve === "short" ? "#7b5b45" : shoe} />
        </g>
        <g className="leg leg-a" transform={model ? "rotate(-8 24 55)" : undefined}>
          <path d="M25 54 L25 86" stroke={o.pants} strokeWidth="6.4" strokeLinecap="round" />
          <path d="M22 88 h9 a3 3 0 0 0 -3 -3 h-6 Z" fill={o.sleeve === "short" ? "#7b5b45" : shoe} />
          {o.pants === o.coat && <path d="M25 58 V84" stroke={dark} strokeWidth=".6" opacity=".6" />}
        </g>
        {o.kurta && <path d="M15 29 Q24 25 33 29 L35 72 Q24 75 13 72 Z" fill={o.kurta} stroke="#d8d1c4" strokeWidth=".6" />}
        {/* torso */}
        {o.len === "asym" ? (
          <path d={`M15 29 Q24 25 33 29 L35 62 Q26 66 20 ${hem} L13 ${hem - 2} Z`} fill={top} />
        ) : (
          <path d={`M15 29 Q24 25 33 29 L${o.len === "long" ? 35.5 : 34} ${hem} Q24 ${hem + 3} ${o.len === "long" ? 12.5 : 14} ${hem} Z`} fill={top} />
        )}
        {!coat && !o.vest && <path d="M20.5 27.6 Q24 31.5 27.5 27.6" fill="none" stroke="#8a9097" strokeWidth="1.2" />}
        {!coat && o.vest && (
          <g>
            <path d="M17.4 29.5 L24 41 L30.6 29.5 L32.6 52.6 Q24 56 15.4 52.6 Z" fill={o.vest} />
            <path d="M24 41 V54" stroke="#3f4248" strokeWidth=".8" />
            {[44, 48, 52].map((y) => <circle key={y} cx="25.2" cy={y} r=".8" fill="#e0b860" />)}
            <path d="M20.6 27 L24 30 L27.4 27 L26.6 29.6 L24 31 L21.4 29.6 Z" fill="#e9e5dc" />
            <path d="M22.6 29.5 L24 31.2 L25.4 29.5 L24 28.2 Z M22 29 l-2 -1 v2.6 Z M26 29 l2 -1 v2.6 Z" fill={o.neckC ?? INK} />
          </g>
        )}
        {coat && o.collar !== "mandarin" && (
          <g>
            <path d="M20 27.5 L24 40 L28 27.5 Z" fill={o.shirt ?? WALL} />
            {o.vest && <path d="M21.2 31 L24 40 L26.8 31 L27.6 44 Q24 46 20.4 44 Z" fill={o.vest} />}
            {o.neck === "tie" && <path d="M23 29.4 h2 l.8 9 l-1.8 2.4 l-1.8 -2.4 Z" fill={o.neckC ?? INK} />}
            {o.neck === "bow" && <path d="M22.6 29.5 L24 31.2 L25.4 29.5 L24 28.2 Z M22 29 l-2 -1 v2.6 Z M26 29 l2 -1 v2.6 Z" fill={o.neckC ?? INK} />}
            {o.collar === "shawl" ? (
              <path d="M20 27.5 Q22.5 36 24 40 L21.6 45 Q17.6 36 17.5 29 Z M28 27.5 Q25.5 36 24 40 L26.4 45 Q30.4 36 30.5 29 Z" fill={dark} />
            ) : (
              <path d="M20 27.5 L24 40 L21.5 44 L17.5 29 Z M28 27.5 L24 40 L26.5 44 L30.5 29 Z" fill={dark} />
            )}
            <path d={`M24 40 V${hem - 1}`} stroke={dark} strokeWidth=".8" />
            <circle cx="25.4" cy="47" r=".9" fill={dark === INK ? "#555" : WALL} />
            <path d="M28.5 36 h3.6 l-.6 1.6 h-2.4 Z" fill={o.neckC && o.neck === "tie" ? o.neckC : WALL} />
          </g>
        )}
        {coat && o.collar === "mandarin" && (
          <g>
            <path d="M20 26.4 Q24 28.6 28 26.4 V29.2 Q24 31 20 29.2 Z" fill={dark} />
            <path d={o.len === "asym" ? "M24 29.5 L28.5 40 L23 66" : `M24 29.5 V${hem - 1}`} fill="none" stroke={dark} strokeWidth=".9" />
            {[33, 38, 43, 48, 53].map((y) => <circle key={y} cx={o.len === "asym" ? 24 + (y < 41 ? (y - 29.5) * 0.43 : 4.5 - (y - 41) * 0.2) + 1.2 : 25.2} cy={y} r=".8" fill={o.gold ? "#e0b860" : WALL} />)}
          </g>
        )}
        {o.gold && (
          <g fill="#e0b860">
            {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={14 + i * 2.6 + (o.len === "long" ? -1 : 0)} cy={hem - 1.6} r=".7" />)}
            <path d="M17 30 l1.6 3 l1.6 -3 M29 30 l1.6 3 l1.6 -3" stroke="#e0b860" strokeWidth=".6" fill="none" />
          </g>
        )}
        {o.stole && <path d="M30 28 Q34 36 31 52 L28 51 Q30.5 38 27.4 29 Z" fill={o.stole} />}
        {/* neck and head */}
        <rect x="22" y="21" width="4.4" height="6" rx="1.5" fill={SKIN2} />
        <circle cx="24.5" cy="15" r="8" fill={SKIN} />
        <path d="M31.8 15.5 q2 1.2 .2 2.6" fill={SKIN2} />
        <circle cx="20" cy="16" r="1.8" fill={SKIN2} />
        {o.safa ? (
          <g>
            <path d="M15.8 13.5 Q15 4 24.5 4 Q34 4 33.2 11.5 Q28 9 24 9.6 Q19 10.4 15.8 13.5 Z" fill={o.safa} />
            <path d="M17 10 Q24 5.2 32.6 9.4 M16.4 12.4 Q24 7.2 33 11" stroke="#fff" strokeWidth=".6" opacity=".55" fill="none" />
            <circle cx="24.5" cy="5.6" r="1.6" fill="#e0b860" />
            <path d="M24.5 5 Q27 -1 28.6 1.4" stroke="#e0b860" strokeWidth="1" fill="none" />
            <path d="M16 13 Q13 20 15 27" stroke={o.safa} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <path d={o.coat ? "M17 14 Q16 5 24 5.5 Q31 4.5 33 10.5 Q29 8.5 25 9.6 Q23 13 20.8 13.6 Q19 14.5 17 14 Z" : "M17 14 Q16.4 6.5 23 6.4 Q30 6 32.6 10.6 Q29.6 9.6 27 10.2 Q25.6 8.6 23.4 10.4 Q21.6 12.6 20.4 12.2 Q19 13.8 17 14 Z"} fill={INK} />
        )}
        <path d="M21 17 Q22 23.5 27 23 Q31 22 32 18 Q30 21 26.5 20.8 Q23 20.5 21 17 Z" fill="#2a211c" opacity=".55" />
        {happy ? (
          <g>
            <circle cx="28.6" cy="14" r="1" fill={INK} />
            <path d="M27.2 18.8 q2 1.6 3.8 -.4" stroke="#7a4d34" strokeWidth=".9" fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <circle cx="28.6" cy="14" r="1" fill={INK} />
            <path d="M27.8 19.4 h2.6" stroke="#7a4d34" strokeWidth=".8" strokeLinecap="round" />
          </g>
        )}
        <path d="M27.2 11.6 h3" stroke={INK} strokeWidth=".9" strokeLinecap="round" />
        {model && o.glasses && (
          <g>
            <path d="M25.8 13.2 L21 14.6" stroke={INK} strokeWidth=".8" />
            <path d="M25.6 12.4 h6.6 q.2 3.4 -2.8 3.6 q-3.2 0 -3.8 -3.6 Z" fill={o.glasses === "sun" ? INK : "rgba(255,255,255,.35)"} stroke={INK} strokeWidth=".8" />
            {o.glasses === "sun" && <path d="M27 13.4 l1.4 1.4" stroke="#fff" strokeWidth=".6" opacity=".7" />}
          </g>
        )}
        <g className="arm arm-a">
          <path d="M25 30 L27 51" stroke={armC === SKIN ? SKIN : top} strokeWidth="5.4" strokeLinecap="round" />
          {o.sleeve === "short" && <path d="M25 30 L25.6 36" stroke={o.shirt} strokeWidth="6" strokeLinecap="round" />}
          {coat && <path d="M24.4 46 l5 -.6" stroke={dark} strokeWidth="1" />}
          {coat && o.shirt && <path d="M26.2 49.4 l2.4 -.3" stroke={o.shirt} strokeWidth="1.4" />}
          <circle cx="27.2" cy="53.4" r="2.4" fill={SKIN} />
          {model && o.watch && <rect x="25" y="49.2" width="4.6" height="2.2" rx=".6" fill="#e0b860" stroke={INK} strokeWidth=".4" />}
          {model && o.bag === "brief" && (
            <g>
              <path d="M24.6 55.4 q2.6 -3.4 5.2 0" fill="none" stroke={INK} strokeWidth="1.1" />
              <rect x="20.4" y="55.4" width="13.6" height="10.4" rx="1.2" fill="#5a3a28" stroke={INK} strokeWidth=".8" />
              <path d="M20.4 59 h13.6" stroke="#3e2719" strokeWidth=".7" />
              <rect x="26.2" y="58.2" width="2" height="2" fill="#e0b860" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
}

/* the outfit he walks out in, shop by shop */
export const OUTFITS: Record<StoreKind, Outfit> = {
  parrys: { name: "Wedding suit", coat: BLUE, dark: "#0e1d78", shirt: WALL, neck: "tie", neckC: "#8a1c2b", pants: BLUE, glasses: "sun", watch: true },
  tnagar: { name: "Sherwani", coat: "#efe2c4", dark: "#d8c49a", len: "long", collar: "mandarin", pants: "#f4ede0", gold: true, safa: "#c0392b", stole: "#a8323e" },
  galada: { name: "Tuxedo", coat: INK, dark: "#2c2c30", collar: "shawl", shirt: WALL, neck: "bow", pants: INK, glasses: "sun", watch: true },
  cbe: { name: "Indo-Western", coat: "#6e1f2f", dark: "#4f1521", len: "asym", collar: "mandarin", pants: "#efe8dc", gold: true, glasses: "specs" },
  madurai: { name: "Bandhgala", coat: "#14205e", dark: "#0b1440", collar: "mandarin", pants: "#14205e", gold: true, glasses: "sun" },
  trichy: { name: "Bandi & kurta", coat: "#c9a56a", dark: "#a8854c", collar: "mandarin", kurta: WALL, sleeveC: "#f4f1ea", pants: WALL, glasses: "specs" },
  chromepet: { name: "Blazer", coat: "#2c46d8", dark: "#1a2fa6", shirt: "#dfe8f5", pants: "#c9b48f", glasses: "specs", bag: "brief" },
  dubai: { name: "White tuxedo", coat: "#f6f3ec", dark: "#ddd6c8", collar: "shawl", shirt: "#fff", neck: "bow", pants: INK, glasses: "sun", bag: "suitcase" },
  nellai: { name: "Waistcoat set", coat: undefined, shirt: WALL, vest: "#5b5f66", neck: "bow", neckC: BLUE, pants: "#5b5f66", glasses: "sun", watch: true },
  blr: { name: "Three-piece suit", coat: "#3a3d44", dark: "#26282d", shirt: WALL, vest: "#3a3d44", neck: "tie", neckC: BLUE, pants: "#3a3d44", glasses: "specs", bag: "brief", watch: true },
  salem: { name: "Velvet tuxedo", coat: "#6b1a3a", dark: "#4a0f27", collar: "shawl", shirt: WALL, neck: "bow", pants: INK, glasses: "sun" },
  rspuram: { name: "Aari-work sherwani", coat: "#13207a", dark: "#0b1450", len: "long", collar: "mandarin", pants: "#f4ede0", gold: true, stole: "#c9a56a" },
};

/* the man who came out of this shop, posing beside it like on a runway */
const MS = 1.2; // the men are drawn at this scale against the shops
function Celebrant({ k, x }: { k: StoreKind; x: number }) {
  const o = OUTFITS[k];
  const w = Math.max(56, o.name.length * 5.4 + 16);
  const top = G - 96 * MS;
  return (
    <g className="cel">
      <path className="cel-spot" d={`M${x + 22 * MS} ${top - 40} L${x - 6} ${G} H${x + 52 * MS} Z`} fill="url(#spot)" />
      <ellipse className="cel-floor" cx={x + 24 * MS} cy={G} rx={30 * MS} ry="4" fill="#fff" opacity=".7" />
      <g className="cel-who" transform={`translate(${x} ${top}) scale(${MS})`}>
        <Person o={o} happy model />
      </g>
      <g className="cel-flash">
        <path d={`M${x - 8} ${top + 30} l3 -8 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 Z`} fill="#fff" stroke="#e0b860" strokeWidth=".8" />
        <path d={`M${x + 58 * MS} ${top + 6} l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 Z`} fill="#fff" stroke="#e0b860" strokeWidth=".8" />
      </g>
      <g className="cel-tag">
        <g transform={`translate(${x + 24 * MS - w / 2} ${top - 20})`}>
          <rect width={w} height="14" rx="7" fill={INK} />
          <path d={`M${w / 2 - 3} 14 l3 3.5 l3 -3.5 Z`} fill={INK} />
          <text x={w / 2} y="9.8" textAnchor="middle" fontSize="8" fontWeight="700" letterSpacing=".4" fill="#fff">{o.name}</text>
        </g>
      </g>
    </g>
  );
}

const SHOP: Record<StoreKind, { x: number; w: number; floors?: number; roof?: Roof; badge?: string }> = {
  parrys: { x: 128, w: 124, floors: 1, roof: "arch" },
  tnagar: { x: 72, w: 176, floors: 3, roof: "flat" },
  galada: { x: 28, w: 168, floors: 2, roof: "glass" },
  cbe: { x: 86, w: 150, floors: 2, roof: "gable" },
  madurai: { x: 16, w: 160, floors: 2, roof: "flat" },
  trichy: { x: 16, w: 150, floors: 2, roof: "arch" },
  chromepet: { x: 82, w: 160, floors: 2, roof: "flat" },
  dubai: { x: 22, w: 170, floors: 2, roof: "glass" },
  nellai: { x: 66, w: 148, floors: 2, roof: "gable" },
  blr: { x: 8, w: 126, floors: 2, roof: "arch" },
  salem: { x: 20, w: 164, floors: 2, roof: "flat" },
  rspuram: { x: 66, w: 156, floors: 3, roof: "arch", badge: "2" },
};

export function StoreScene({ k }: { k: StoreKind }) {
  return (
    <svg className={`sc sc-${k}`} viewBox="0 0 320 230" aria-hidden="true" overflow="visible">
      <defs>
        <linearGradient id="spot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6d6" stopOpacity="0" />
          <stop offset="1" stopColor="#fff6d6" stopOpacity=".75" />
        </linearGradient>
      </defs>
      <Landmark k={k} />
      {SHOP[k].x > 30 && <Lamp x={SHOP[k].x - 18} />}
      <Shop {...SHOP[k]} />
      <Celebrant k={k} x={Math.min(SHOP[k].x + SHOP[k].w + 14, 320 - 48 * MS)} />
    </svg>
  );
}

/* the man walking the road while you scroll: in everyday clothes, on his way to the next Mizaj shop */
export function Walker() {
  return (
    <svg className="ab-walker" viewBox="0 0 48 96" aria-hidden="true">
      <Person o={PLAIN} />
    </svg>
  );
}
