import type { Postcard } from "./engine";
type BookOptions = {
  start?: number;
  autoPlay?: boolean;
  mark?: string;
  review?: boolean;
  writing?: boolean;
  full?: boolean;
  sample?: boolean;
  download?: boolean;
  onPage?: (page: number) => void;
  onExit?: () => void;
};
// 此函数也随加密副本离线运行，不读取模块变量，用户文字始终通过画布和 textContent 输出。
export function mountBook(
  root: HTMLElement,
  pictures: { src: string }[],
  cards: Postcard[],
  dates: string[],
  opts: BookOptions = {},
) {
  const headings = [
    "把这一刻收藏",
    "心里那句话",
    "悄悄长大",
    "一路走来",
    "一点暖意",
    "明天的模样",
    "隔着十年，问候你",
  ];
  const notes = [
    "愿你还记得，那天的光。",
    "有些话，写给自己听就好。",
    "一点一点来，也是在往前走。",
    "辛苦啦。歇一会儿再出发吧。",
    "那些小小的温暖，值得记很久。",
    "愿你的清晨，有喜欢的声音。",
    "十年后的你，见字如面。",
  ];
  const ink = "#173f40",
    rust = "#b04c32",
    paper = "#fffaf0",
    kai = '"Kaiti SC","KaiTi","STKaiti","Songti SC",serif';
  const mark = opts.mark || "0";
  const serif =
    mark[0] === "1"
      ? '"STXingkai","华文行楷",' + kai
      : mark[0] === "2"
        ? '"Songti SC","SimSun","宋体",serif'
        : kai;
  const num = (n: number) => String(n).padStart(2, "0");
  let current = opts.start ?? 0,
    revision = 0,
    disposed = false,
    autoplay = 0,
    until = 0,
    cleanup = 0;
  const box = document.createElement("section");
  box.className = "album33" + (opts.full ? " open33" : "");
  box.setAttribute("aria-label", "七张明信片");
  const node = (parent: HTMLElement, tag: string, cls: string, text = "") => {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = text;
    parent.appendChild(el);
    return el;
  };
  function button(parent: HTMLElement, name: string, fn: () => void, cls = "") {
    const b = document.createElement("button");
    b.type = "button";
    b.className = cls;
    b.textContent = name;
    b.onclick = fn;
    parent.appendChild(b);
    return b;
  }
  const head = node(box, "div", "albumTop");
  node(
    head,
    "span",
    "filmTitle33",
    opts.sample ? "致十年后的我 · 示例" : "致十年后的我",
  );
  if (opts.onExit)
    button(
      head,
      opts.review ? "核对与封存" : opts.sample ? "开始写信" : "读整封信",
      opts.onExit,
      "exit33",
    );
  const area = node(box, "div", "stage33");
  const voice = node(box, "div", "sr33");
  voice.setAttribute("aria-live", "polite");
  const nav = node(box, "div", "bookNav");
  const prev = button(nav, "上一张", () => move(current - 1), "prev33");
  const dots = node(nav, "div", "bookDots");
  const tabs = cards.map((_, i) => {
    const b = button(dots, num(i + 1), () => move(i));
    b.setAttribute("aria-label", "第 " + (i + 1) + " 张");
    return b;
  });
  const next = button(nav, "下一张", () => move(current + 1), "next33");
  const foot = node(box, "div", "albumFoot");
  const auto = button(foot, "自动播放", toggle);
  if (opts.download) {
    button(foot, "保存本张 PNG", () => {
      const c = area.querySelector<HTMLCanvasElement>(".pageNow canvas");
      if (
        !c ||
        !window.confirm(
          "图片会显示这一页的原问和回答，不带口令保护。保存到本机吗？",
        )
      )
        return;
      if (disposed) return;
      const a = document.createElement("a");
      a.download = "明信片-" + num(current + 1) + ".png";
      a.href = c.toDataURL("image/png");
      a.click();
    });
  }
  if (!opts.full) button(foot, "全屏播放", () => expand(true), "expand33");
  const tip = node(box, "div", "wheelHint", "选一张慢慢读，或点自动播放");
  const dialog = document.createElement("dialog");
  dialog.className = "albumDialog33";
  root.replaceChildren(box);
  if (opts.full) {
    root.appendChild(dialog);
    dialog.appendChild(box);
    dialog.showModal();
    dialog.oncancel = (e) => {
      e.preventDefault();
      opts.onExit?.();
    };
  }
  const images = new Map<number, HTMLImageElement>();
  function render(image: HTMLImageElement, i: number) {
    const [question, answer] = cards[i];
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    const w = 1500,
      h = 1280;
    canvas.width = w;
    canvas.height = h;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", question + " " + (answer || "留白"));
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, w, h);
    const type = (
      font: string,
      color: string,
      align: CanvasTextAlign = "left",
    ) => {
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
    };
    const line = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      size = 2,
    ) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };
    const wrap = (text: string, width: number) => {
      const lines: string[] = [];
      let row = "";
      for (const c of text.replace(/\s+/gu, " ")) {
        if (
          row &&
          ctx.measureText(row + c).width > width &&
          (!/[，。！？；、：”…,.!?]/u.test(c) ||
            ctx.measureText(row).width > width)
        ) {
          lines.push(row);
          row = "";
        }
        row += c;
      }
      if (row) lines.push(row);
      if (lines.length === 2 && Array.from(lines[1]).length < 8) {
        const parts = Array.from(lines[0]);
        const split = parts.findIndex(
          (c, k) => k >= 6 && /[，。？！,]/u.test(c),
        );
        if (split !== -1) {
          const tail = parts.slice(split + 1).join("") + lines[1];
          if (ctx.measureText(tail).width <= width) {
            lines[0] = parts.slice(0, split + 1).join("");
            lines[1] = tail;
          }
        }
      }
      return lines;
    };
    const phrase = answer || "这一页，留给未来的你落笔。";
    let font = 68,
      rows: string[] = [];
    for (; font >= 42; font -= 2) {
      type(font + "px " + serif, ink);
      rows = wrap(phrase, 1300);
      if (rows.length <= 3 || rows.length * Math.ceil(font * 1.38) <= 362)
        break;
    }
    font = Math.max(font, 42);
    const gap = Math.round(font * 1.43);
    const artH = Math.min(
      698,
      1280 - 36 - 220 - 139 - (rows.length - 0.4) * gap,
    );
    const artW = 1428;
    const srcH = Math.min(
      image.naturalHeight,
      Math.round((artH * image.naturalWidth) / artW),
    );
    const lift = [6, 7, 8].includes(cards[i][2]);
    ctx.drawImage(
      image,
      0,
      (image.naturalHeight - srcH) * (lift ? 0.18 : 1),
      image.naturalWidth,
      srcH,
      36,
      36,
      artW,
      artH,
    );
    if (lift) {
      ctx.fillStyle = "#102f39d9";
      ctx.fillRect(58, artH - 43, 210, 53);
      type("30px sans-serif", "#fff9e6");
      ctx.fillText("AI 生成 · 插画", 73, artH - 16);
    }
    // 独立的邮戳和邮票印在画幅安静的一角。
    ctx.save();
    ctx.translate(1316, 176);
    ctx.rotate(0.105);
    ctx.fillStyle = "#fff8df";
    ctx.fillRect(-102, -112, 204, 224);
    ctx.fillStyle = rust;
    ctx.fillRect(-93, -103, 186, 206);
    ctx.strokeStyle = "#fff8df";
    ctx.lineWidth = 5;
    ctx.setLineDash([5, 8]);
    ctx.strokeRect(-84, -94, 168, 188);
    ctx.setLineDash([]);
    if (mark[1] === "D" || mark[1] === "T") {
      if (mark[1] === "T") {
        type("122px " + serif, "#fff5d3", "center");
        ctx.fillText(mark.slice(2), 0, -10, 146);
      } else {
        ctx.strokeStyle = "#fff5d3";
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = 8;
        for (const stroke of mark.slice(2).split(".")) {
          ctx.beginPath();
          for (let j = 0; j < stroke.length; j += 2) {
            const x = (parseInt(stroke[j], 32) - 15.5) * 4.4,
              y = (parseInt(stroke[j + 1], 32) - 15.5) * 4.4 - 12;
            if (!j) ctx.moveTo(x - 0.1, y);
            ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      type("600 20px Georgia", "#fff5d3", "center");
      ctx.fillText("M A R K", 0, 74);
    } else {
      type("600 23px Georgia, serif", "#fff5d3", "center");
      ctx.fillText("MARK   印", 0, -57);
      type("italic 700 93px Georgia", "#fff5d3", "center");
      ctx.fillText("10", 0, 1);
      type("600 23px Georgia", "#fff5d3", "center");
      ctx.fillText("Y E A R S", 0, 65);
    }
    ctx.restore();
    ctx.save();
    ctx.translate(mark.length > 1 ? 1084 : 1180, 259);
    ctx.rotate(-0.18);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(29,55,56,.68)";
    for (let y = -18; y <= 18; y += 18) {
      ctx.beginPath();
      ctx.moveTo(-119, y);
      ctx.bezierCurveTo(-25, y - 45, 31, y + 45, 141, y);
      ctx.stroke();
    }
    ctx.restore();
    const y = artH + 36;
    // 纸面署名、问句与手写回答保留为同一张可下载的高清卡。
    type("bold 35px Georgia", rust);
    ctx.fillText(num(i + 1) + "  /  07", 86, y + 57);
    line(248, y + 37, 248, y + 73, "#d7c9b3");
    type("34px 'Microsoft YaHei',sans-serif", rust);
    ctx.fillText(headings[i], 280, y + 56);
    type("32px Georgia,serif", "#5d7370", "right");
    ctx.fillText(dates[0] + "    →    " + dates[1], 1414, y + 57);
    type("600 53px 'Microsoft YaHei',sans-serif", ink);
    ctx.fillText(question, 82, y + 142, 1332);
    const baseline = y + 220;
    for (let j = 0; j < rows.length; j++) {
      const cy = baseline + j * gap;
      line(88, cy + gap * 0.52, 1412, cy + gap * 0.52, "#dcdacf", 2);
      type(font + "px " + serif, answer ? ink : "#7d837d");
      ctx.fillText(rows[j], 93, cy + 6, 1312);
    }
    type("38px " + serif, rust);
    ctx.fillText(notes[i], 88, 1205, 985);
    type("italic 32px Georgia", "#7c8983", "right");
    ctx.fillText("Postcard   " + num(i + 1), 1410, 1205);
    // 双色航空信封的封边。
    ctx.save();
    ctx.beginPath();
    ctx.rect(37, h - 29, 1426, 10);
    ctx.clip();
    for (let x = 12; x < w; x += 80) {
      line(x, h - 8, x + 27, h - 40, "#cc755b", 27);
      line(x + 40, h - 8, x + 67, h - 40, "#52787a", 27);
    }
    ctx.restore();
    return canvas;
  }

  function hint() {
    tip.textContent =
      current === 6
        ? "七张都读完了。愿你一直好好照顾自己。"
        : autoplay
          ? "正在自动播放 · 第 " + (current + 1) + " 张，共七张"
          : "可以选一张慢慢读，也可以自动播放";
  }
  function stop() {
    window.clearInterval(autoplay);
    autoplay = 0;
    hint();
    auto.textContent =
      current === 6 ? "从头播放" : current === 0 ? "自动播放" : "继续播放";
    auto.setAttribute("aria-pressed", "false");
  }
  function toggle() {
    if (autoplay) {
      stop();
      return;
    }
    if (current === 6) move(0);
    auto.textContent = "暂停播放";
    auto.setAttribute("aria-pressed", "true");
    autoplay = window.setInterval(() => {
      if (current === 6 || document.hidden) {
        stop();
        return;
      }
      move(current + 1, true);
    }, 4900);
    hint();
  }
  function expand(autoPlay: boolean) {
    stop();
    const mounted = document.createElement("div");
    root.appendChild(mounted);
    const inside = mountBook(mounted, pictures, cards, dates, {
      ...opts,
      full: true,
      autoPlay,
      start: autoPlay ? 0 : current,
      onPage: undefined,
      onExit: () => {
        const i = inside.index();
        inside.destroy();
        mounted.remove();
        child = undefined;
        move(i);
      },
    });
    child = inside;
  }
  let child: { destroy: () => void } | undefined;
  function move(i: number, playing = false) {
    if (!playing) stop();
    if (i >= 0 && i < 7 && i !== current) {
      opts.onPage?.(i);
      void display(i, true);
    }
  }
  async function display(i: number, animate = false) {
    const previous = current;
    const rev = ++revision;
    current = i;
    const [question, answer, art] = cards[i];
    const img = images.get(art) ?? new Image();
    if (!images.has(art)) {
      images.set(art, img);
      img.src = pictures[art].src;
    }
    try {
      await img.decode();
    } catch {
      if (!disposed && rev === revision)
        tip.textContent = "插画未能加载，请重新打开。";
      return;
    }
    if (disposed || rev !== revision) return;
    if (opts.full) dialog.style.setProperty("--view33", "url(" + img.src + ")");
    const old = area.querySelector<HTMLElement>(".pageNow");
    area.querySelector(".pageOld")?.remove();
    const page = document.createElement("div");
    page.className = "sheet33 pageNow";
    page.appendChild(render(img, i));

    window.clearTimeout(cleanup);
    if (
      old &&
      animate &&
      previous !== i &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      old.setAttribute("aria-hidden", "true");
      old.className = "sheet33 pageOld";
      page.classList.add("fade33");
      cleanup = window.setTimeout(() => {
        old.remove();
        page.className = "sheet33 pageNow";
      }, 735);
    } else old?.remove();
    area.appendChild(page);
    voice.textContent =
      "第 " + (i + 1) + " 张。" + question + " " + (answer || "这一页留白。");
    tabs.forEach((t, n) => t.setAttribute("aria-current", String(n === i)));
    prev.disabled = i === 0;
    next.disabled = i === 6;
    if (i === 6 || !autoplay) stop();
    else hint();
  }
  const wheel = (e: WheelEvent) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY)
      return;
    const sign = Math.sign(e.deltaY);
    const now = performance.now();
    const edge = current + sign < 0 || current + sign > 6;
    if (!opts.full && edge && now > until) return;
    e.preventDefault();
    if (now < until || edge || (Math.abs(e.deltaY) < 4 && !e.deltaMode)) return;
    until = now + 740;
    move(current + sign);
  };
  let from: number | null = null;
  const zone = opts.full ? dialog : area;
  if (!opts.writing) {
    zone.addEventListener("wheel", wheel, { passive: false });
    zone.addEventListener(
      "touchstart",
      (e) => {
        from = e.touches.length === 1 ? e.touches[0].clientY : null;
      },
      { passive: true },
    );
    zone.addEventListener("touchend", (e) => {
      if (from === null || !e.changedTouches.length) return;
      const delta = from - e.changedTouches[0].clientY;
      if (Math.abs(delta) > 36) move(current + Math.sign(delta));
      from = null;
    });
    zone.addEventListener("touchcancel", () => {
      from = null;
    });
    box.tabIndex = 0;
    box.onkeydown = (e) => {
      if (
        e.key === "ArrowDown" ||
        e.key === "PageDown" ||
        e.key === "ArrowRight"
      ) {
        e.preventDefault();
        move(current + 1);
      }
      if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        move(current - 1);
      }
      if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        move(e.key === "Home" ? 0 : 6);
      }
    };
  }
  if (opts.full) box.focus({ preventScroll: true });
  void display(current);
  if (opts.autoPlay) {
    if (opts.full) toggle();
    else expand(true);
  }
  return {
    index: () => current,
    change: (nextCards: Postcard[], i: number) => {
      const repaint =
        i !== current ||
        JSON.stringify(nextCards[i]) !== JSON.stringify(cards[current]);
      cards = nextCards;
      if (repaint) void display(i, current !== i);
    },
    destroy: () => {
      if (disposed) return;
      disposed = true;
      child?.destroy();
      stop();
      window.clearTimeout(cleanup);
      dialog.close();
      dialog.remove();
      box.remove();
      images.clear();
    },
  };
}
