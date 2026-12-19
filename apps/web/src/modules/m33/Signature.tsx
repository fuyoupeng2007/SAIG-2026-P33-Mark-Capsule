import { useRef, useState, type PointerEvent } from "react";

// 控制点按 32×32 网格编码，保留笔画间的停顿和单点，避免把位图放进 NFC。
type Point = [number, number];
function point(event: PointerEvent<SVGSVGElement>): Point {
  const r = event.currentTarget.getBoundingClientRect();
  const clamp = (n: number) =>
    Math.max(0, Math.min(31, Math.round(n * 35 - 2)));
  return [
    clamp((event.clientX - r.left) / r.width),
    clamp((event.clientY - r.top) / r.height),
  ];
}
function encode(points: Point[]) {
  const out: Point[] = [];
  for (const p of points) {
    const b = out.at(-1),
      a = out.at(-2);
    if (b && b[0] === p[0] && b[1] === p[1]) continue;
    if (a && b) {
      const dx = p[0] - a[0],
        dy = p[1] - a[1],
        len = Math.hypot(dx, dy);
      if (
        len > 0 &&
        Math.abs((b[0] - a[0]) * dy - (b[1] - a[1]) * dx) < len * 0.57 &&
        Math.hypot(b[0] - a[0], b[1] - a[1]) < len
      )
        out.pop();
    }
    out.push(p);
  }
  return out.map(([x, y]) => x.toString(32) + y.toString(32)).join("");
}
function path(line: string) {
  const pairs = line.match(/../g) ?? [];
  return (
    pairs
      .map(
        ([x, y], i) =>
          (i ? "L" : "M") + parseInt(x, 32) + " " + parseInt(y, 32),
      )
      .join(" ") + "l.01 0"
  );
}
export function Signature({
  mark,
  change,
  busy,
}: {
  mark: string;
  change: (s: string) => void;
  busy: boolean;
}) {
  const [open, setOpen] = useState(false),
    [trace, draw] = useState(""),
    [hint, note] = useState("");
  const [ime, compose] = useState<string | null>(null);
  const pending = useRef<Point[]>([]);
  const font = mark[0],
    glyph = mark[1] === "T" ? mark.slice(2) : "";
  const lines = mark[1] === "D" ? mark.slice(2).split(".") : [];
  function ink(items: string[]) {
    const next = font + (items.length ? "D" + items.join(".") : "");
    if (next.length > 512) {
      note("笔画较多，这一笔未盖上。可以撤销或换成打字。");
      return;
    }
    note("");
    change(next);
  }
  function type(text: string) {
    const c = Array.from(text.trim())[0];
    note("");
    change(c ? font + "T" + c : font);
  }
  return (
    <div className="signature33">
      <button
        type="button"
        className="sigOpen33"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span>
          <b>印</b> 手写或粘贴一个字 · 选字体
        </span>
        <span>{open ? "收起" : mark.length > 1 ? "已盖印  ›" : "展开  ›"}</span>
      </button>
      {open && (
        <fieldset disabled={busy}>
          <div className="fontRow33">
            {["清秀楷书", "自在行楷", "书信宋体"].map((label, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={font === String(i)}
                onClick={() => change(String(i) + mark.slice(1))}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="inkRow33">
            <svg
              role="img"
              aria-label="手写一个字"
              viewBox="-2 -2 35 35"
              onPointerDown={(e) => {
                if (busy || !e.isPrimary || e.button !== 0) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                pending.current = [point(e)];
                draw(encode(pending.current));
              }}
              onPointerMove={(e) => {
                if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                pending.current.push(point(e));
                draw(encode(pending.current));
              }}
              onPointerUp={(e) => {
                if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                ink([...lines, encode([...pending.current, point(e)])]);
                draw("");
              }}
              onLostPointerCapture={() => draw("")}
            >
              <path
                d="M-2 15.5h35M15.5 -2v35M-2 -2l35 35M-2 33l35 -35"
                fill="none"
                stroke="#c377603d"
                strokeWidth=".3"
                strokeDasharray="1 1"
              />
              {glyph && !trace && (
                <text
                  x="15.5"
                  y="25"
                  fontSize="27"
                  textAnchor="middle"
                  fill="#ac452c"
                  fontFamily={
                    ["KaiTi,serif", "STXingkai,KaiTi,serif", "SimSun,serif"][
                      +font
                    ]
                  }
                >
                  {glyph}
                </text>
              )}
              {[...lines, trace].map(
                (s, i) =>
                  s && (
                    <path
                      key={i}
                      d={path(s)}
                      stroke="#ac452c"
                      fill="none"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ),
              )}
            </svg>
            <div>
              <label>
                在格子里写，或粘贴一个字
                <input
                  aria-label="印章文字"
                  placeholder="如「念」"
                  autoComplete="off"
                  value={ime ?? glyph}
                  onFocus={(e) => e.target.select()}
                  onCompositionStart={() => compose(glyph)}
                  onCompositionEnd={(e) => {
                    compose(null);
                    type(e.currentTarget.value);
                  }}
                  onChange={(e) => {
                    if (
                      ime !== null ||
                      (e.nativeEvent as InputEvent).isComposing
                    )
                      compose(e.target.value);
                    else type(e.target.value);
                  }}
                />
              </label>
              <button
                type="button"
                disabled={!lines.length}
                onClick={() => ink(lines.slice(0, -1))}
              >
                撤一笔
              </button>
              <button type="button" onClick={() => ink([])}>
                清空
              </button>
            </div>
          </div>
          <small role="status">
            {hint || "七张卡共用这枚印章。更换字体也会改变回答的字形。"}
          </small>
        </fieldset>
      )}
    </div>
  );
}
