import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  LockKeyhole,
  PenLine,
  Images,
  Inbox,
  ScrollText,
  Mail,
  Nfc,
  RefreshCw,
  Check,
  Download,
  Clock3,
  ShieldCheck,
} from "lucide-react";
import {
  bodyLimit,
  today,
  dateLabel,
  compose,
  validPass,
  seal,
  unlock,
  ndef,
  type Letter,
} from "./engine";
import {
  emptyReplies,
  interview,
  mainCount,
  organize,
  suggestArt,
  turns,
} from "./agents";
import { pictures, displayOrder } from "./gallery";
import { download, offline } from "./backup";
import { Signature } from "./Signature";
import { Deck } from "./Deck";
import { buildCards, example } from "./postcards";
import "./letter.css";
import { Cover, Delivery, NfcExample } from "./PostOffice";

const prefix = "mark33.";
const path = "/s/33";
const localFile = location.protocol === "file:";

const getToken = () => location.hash.slice(1);

function entries() {
  try {
    return Object.keys(localStorage)
      .filter((k) => k.startsWith(prefix))
      .sort()
      .reverse()
      .flatMap((key) => {
        const value = localStorage.getItem(key);
        return value && /^v[12]\.[\w-]+$/.test(value) ? [{ key, value }] : [];
      });
  } catch {
    return [];
  }
}
function Archive({
  page = false,
  selected = "",
}: {
  page?: boolean;
  selected?: string;
}) {
  const [mail, load] = useState(entries);
  useEffect(() => {
    const refresh = () => load(entries());
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);
  if (page)
    return (
      <section className="mailroom33">
        <div className="mailTitle33">
          <div className="postal33">
            <Inbox />
            本机信箱
          </div>
          <h1>留给未来的信</h1>
          <p>只有确认封存的信才会留在这台设备上。拆信需要原来的口令。</p>
        </div>
        <div className="letters33">
          {!mail.length && (
            <div className="emptyBox33">
              <Mail />
              <h2>这里还没有封存的信</h2>
              <a href="#compose">
                去写信 <ArrowRight />
              </a>
            </div>
          )}
          {mail.map(({ key, value }) => {
            const stamp = key.slice(prefix.length).split("-")[0];
            const date = /^\d{13}$/.test(stamp)
              ? new Date(Number(stamp))
              : null;
            return (
              <div className="mailRow33" key={key}>
                <div className="mailIcon33">
                  <Mail />
                </div>
                <div>
                  <strong>私密信件 · {key.slice(-6)}</strong>
                  <small>
                    {date
                      ? date.toLocaleString("zh-CN", { hour12: false })
                      : "本机存档"}
                    {value === selected ? "　· 当前信件" : ""}
                  </small>
                </div>
                <div className="mailOps33">
                  <a href={"#write/" + value}>
                    <Nfc />
                    写卡
                  </a>
                  <a href={"#" + value}>
                    <LockKeyhole />
                    拆信
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  if (!mail.length) return null;
  return (
    <details className="archive">
      <summary>本机已封存 · {mail.length} 封</summary>
      {mail.map(({ key, value }) => (
        <button key={key} onClick={() => (location.hash = value)}>
          <LockKeyhole size={15} />
          私密信件 · {key.slice(-6)}
        </button>
      ))}
    </details>
  );
}
function Composer({
  selected,
  view,
  onDraft,
  onSave,
}: {
  selected: string;
  view: string;
  onDraft: (value: number) => void;
  onSave: (value: string) => void;
}) {
  const [step, go] = useState(0),
    [answers, update] = useState(emptyReplies),
    [alternates, rephrase] = useState<boolean[]>(turns.map(() => false)),
    [choices, paint] = useState<(number | null)[]>(Array(7).fill(null)),
    [asked, remember] = useState<string[]>(Array(7).fill("")),
    [mark, setMark] = useState("0"),
    [page, setPage] = useState(0),
    [manual, changeDraft] = useState<{ source: string; text: string } | null>(
      null,
    ),
    [version, chooseVersion] = useState<"arranged" | "raw" | "manual">(
      "arranged",
    ),
    [pass, setPass] = useState(""),
    [again, repeat] = useState(""),
    [agreed, agree] = useState(false),
    [busy, wait] = useState(false),
    [message, say] = useState(""),
    [date] = useState(today),
    [start, setStart] = useState(0),
    [seconds, tick] = useState(0);
  const sample = view === "example";
  const review = view === "review" || view === "play";
  const activeView = review || view === "compose" || sample;
  const currentPrompt = interview(step, answers, alternates[step]);
  const question = asked[step] || currentPrompt.question;
  const help =
    question === currentPrompt.question
      ? currentPrompt.help
      : "把当时想说的话，慢慢写下来。";
  const cards = buildCards(answers, asked, choices);
  if (step < 7 && !review) cards[step][0] = question;
  const raw = compose(answers);
  const draft = organize(answers);
  const hasDraft =
    !!raw || mark !== "0" || choices.some((v) => v !== null) || step > 0;
  const state = raw ? 2 : hasDraft ? 1 : 0;
  useEffect(() => onDraft(state), [state, onDraft]);
  useEffect(() => {
    if (!activeView) {
      setPass("");
      repeat("");
      agree(false);
    }
  }, [activeView]);
  useEffect(() => {
    if (review && !raw) location.replace("#compose");
  }, [review, raw]);
  const body =
    version === "manual" && manual
      ? manual.text
      : version === "raw"
        ? raw
        : draft.body;
  const active = review ? page : Math.min(step, 6);
  const suggestion = suggestArt(cards[active][1]);
  const mode = cards[active][2];
  const filled = cards.filter(([, a]) => a).length;
  const previous = answers
    .slice(0, step)
    .map((s, i) => ({ s, i }))
    .filter((a) => a.s.trim());
  const last = previous.at(-1);
  const ready =
    agreed &&
    !!body.trim() &&
    body.length <= bodyLimit &&
    validPass(pass) &&
    pass === again &&
    !busy;
  const lastMain = step >= mainCount - 1;
  useEffect(() => {
    if (!start || !activeView) return;
    const t = setInterval(
      () => tick(Math.floor((Date.now() - start) / 1000)),
      500,
    );
    return () => clearInterval(t);
  }, [start, activeView]);
  useEffect(() => {
    if (activeView && (step > 0 || review))
      document
        .getElementById("letter-panel")
        ?.scrollIntoView({ block: "nearest" });
  }, [step, activeView, view, review]);
  const duration = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  function revisit(index: number) {
    if (busy) return;
    if (review) location.hash = "compose";
    agree(false);
    go(index);
  }
  function arrange() {
    if (!raw) return;
    chooseVersion(manual?.source === raw ? "manual" : "arranged");
    setPage(0);
    location.hash = "play";
    agree(false);
  }
  function next() {
    if (lastMain) {
      arrange();
      return;
    }
    if (!answers[step].trim()) return;
    go(step + 1);
  }
  function pick(i: number) {
    paint(
      choices.map((value, index) =>
        index === active ? i : review ? cards[index][2] : value,
      ),
    );
    agree(false);
  }
  async function save() {
    if (!ready) return;
    wait(true);
    say("");
    try {
      const encrypted = await seal(
        [date, cards[0][2], body, cards, mark === "0" ? undefined : mark],
        pass,
      );
      localStorage.setItem(
        prefix + Date.now() + "-" + crypto.randomUUID(),
        encrypted,
      );
      onSave(encrypted);
    } catch {
      say("未能保存。请使用 localhost 或 HTTPS，允许浏览器本地存储后再试。");
    } finally {
      wait(false);
    }
  }
  if (view === "cards") {
    const collection = raw ? cards : example;
    return (
      <section className="collection33">
        <div className="collectionView33">
          <Deck
            cards={collection}
            index={page}
            date={date}
            mark={raw ? mark : "1T念"}
            onPage={setPage}
            download={!raw}
          />
        </div>
        <div className="collectionList33">
          <div className="postal33">
            <Images />
            {raw
              ? "写信草稿 · 已写 " + filled + " / 7"
              : "虚构示例 · 海边的夏天"}
          </div>
          <h1>七张明信片</h1>
          <div className="picks33">
            {collection.map(([q, a, id], i) => (
              <button
                key={i}
                aria-pressed={page === i}
                onClick={() => setPage(i)}
              >
                <img src={pictures[id].src} alt="" />
                <i>0{i + 1}</i>
                <span>{q}</span>
                {a && <Check />}
              </button>
            ))}
          </div>
          <div className="prepActions33">
            {raw ? (
              <>
                <button
                  onClick={() => {
                    go(page);
                    agree(false);
                    location.hash = "compose";
                  }}
                >
                  写第 {page + 1} 张
                </button>
                <a href="#review">
                  核对与封存 <ArrowRight />
                </a>
              </>
            ) : (
              <>
                <a href={selected ? "#" + selected : "#compose"}>
                  {selected ? "拆信看我的明信片" : "开始写信"}
                  <ArrowRight />
                </a>
                {selected && <a href="#inbox">选择其他信件</a>}
              </>
            )}
          </div>
        </div>
      </section>
    );
  }
  if (!activeView || (review && !raw)) return null;
  return (
    <>
      <section className="postcard">
        <div className="kicker">MARK 印　 /　 TIME CAPSULE</div>
        <h1>
          致十年后的<span>我</span>
        </h1>
        {!review && (
          <div className="intro33">
            <span>聊三分钟，生成后自动播放</span>
            <button
              type="button"
              aria-label="播放七张示例"
              onClick={() => (location.hash = "example")}
            >
              播放七张示例
            </button>
          </div>
        )}
        {sample && (
          <Deck
            cards={example}
            sample
            autoPlay
            mark="1T念"
            full
            download
            date={date}
            close={() => {
              location.hash = "compose";
            }}
          />
        )}
        {view === "play" && (
          <Deck
            cards={cards}
            full
            autoPlay
            review
            date={date}
            mark={mark}
            close={() => {
              location.hash = "review";
            }}
          />
        )}
        <Deck
          key={review ? "review" : "chat"}
          date={date}
          index={active}
          cards={cards}
          writing={!review}
          mark={mark}
          autoPlay={false}
          review={review}
          onPage={review ? setPage : undefined}
        />
        <Signature
          mark={mark}
          busy={busy}
          change={(s) => {
            setMark(s);
            agree(false);
          }}
        />
        {review && (
          <div className="editCard33">
            <span>
              第 {active + 1} 张　{filled}/7 已填写
            </span>
            <button
              type="button"
              onClick={() => revisit(active)}
              disabled={busy}
            >
              {cards[active][1] ? "改这张的回答" : "补上这张的回答"}
            </button>
          </div>
        )}
        <div className="pictureTitle">
          <span aria-live="polite">
            第 {active + 1} 张　<b>{pictures[mode].name}</b>
          </span>
          <a
            href={pictures[mode].src}
            download={pictures[mode].name + (mode < 2 ? ".svg" : ".webp")}
          >
            <Download />
            下载原图
          </a>
          <button
            type="button"
            className="plain33"
            disabled={busy}
            onClick={() =>
              pick(
                displayOrder[
                  (displayOrder.indexOf(mode) + 1) % displayOrder.length
                ],
              )
            }
          >
            <RefreshCw />
            换一张
          </button>
        </div>
        <div className="palette" role="group" aria-label="选择插画">
          {displayOrder.map((i) => (
            <button
              type="button"
              key={i}
              aria-pressed={i === mode}
              title={pictures[i].name}
              aria-label={pictures[i].name}
              disabled={busy}
              onClick={() => pick(i)}
            >
              <img alt="" src={pictures[i].src} />
              {i === mode && <Check className="picked33" />}
            </button>
          ))}
        </div>
        <p className="privacy">
          <ShieldCheck />
          仅凭口令拆信 · 不公开 · 不定时发送
        </p>
        <Archive />
      </section>
      <section
        id="letter-panel"
        className={review ? "sheet finalDraft33" : "sheet"}
      >
        <div className="progress33">
          <span>
            {review
              ? "核对与封存"
              : step < mainCount
                ? "第 " + (step + 1) + " 问 / 共 " + mainCount + " 问"
                : "多聊一句　" +
                  (step + 1 - mainCount) +
                  " / " +
                  (turns.length - mainCount)}
          </span>
          <span>
            <Clock3 />
            {duration}　{seconds < 180 ? "约 3 分钟" : "可继续写"}
          </span>
        </div>
        <div className="track33">
          <i
            style={{
              width:
                (review
                  ? 100
                  : (Math.min(step + 1, mainCount) / (mainCount + 1)) * 100) +
                "%",
            }}
          />
        </div>
        {!review ? (
          <form
            autoComplete="off"
            onSubmit={(e) => {
              e.preventDefault();
              next();
            }}
          >
            {last && (
              <details className="past33" key={step}>
                <summary title="展开对话，点选回答可修改">
                  <span>“{last.s}”</span>
                  <small>回看 {previous.length} 条</small>
                </summary>
                <div className="earlier">
                  {previous.map(({ s, i }) => (
                    <button key={i} type="button" onClick={() => revisit(i)}>
                      <small>
                        {asked[i] ||
                          interview(i, answers, alternates[i]).question}
                      </small>
                      <span>{s}</span>
                    </button>
                  ))}
                </div>
              </details>
            )}
            <div aria-live="polite">
              <div className="phase33">
                <span>
                  {step < 2
                    ? "今天的片刻"
                    : step < 5 || step === 7
                      ? "眼下的牵挂"
                      : step < 7
                        ? "十年后的约定"
                        : "再聊一会儿"}
                </span>
                <button
                  type="button"
                  className="plain33"
                  onClick={() => {
                    rephrase(alternates.map((v, i) => (step === i ? !v : v)));
                    remember(
                      asked.map((q, i) =>
                        i === step
                          ? interview(step, answers, !alternates[step]).question
                          : q,
                      ),
                    );
                  }}
                >
                  <RefreshCw />
                  {alternates[step] ? "换回原问" : "换个问法"}
                </button>
              </div>
              <h2>
                <label htmlFor="reply33">{question}</label>
              </h2>
              <p>{help}</p>
            </div>
            <div className="writing">
              <textarea
                key={step}
                id="reply33"
                autoFocus={step > 0}
                spellCheck={false}
                autoComplete="off"
                maxLength={150}
                placeholder={step === 0 ? "今天，我……" : "接着聊聊吧……"}
                value={answers[step]}
                onChange={(e) => {
                  if (!start) setStart(Date.now());
                  if (step < 7 && !asked[step])
                    remember(asked.map((q, i) => (i === step ? question : q)));
                  update(
                    answers.map((a, i) => (i === step ? e.target.value : a)),
                  );
                }}
              />
              <small>{answers[step].length} / 150</small>
            </div>
            <div className="actions talk33">
              {step > 0 && (
                <button
                  type="button"
                  className="plain33"
                  onClick={() => revisit(step - 1)}
                >
                  上一问
                </button>
              )}
              {lastMain && step < turns.length - 1 && (
                <button type="button" onClick={() => revisit(step + 1)}>
                  再聊一问
                </button>
              )}
              {!lastMain && !answers[step].trim() && (
                <button
                  type="button"
                  className="plain33"
                  onClick={() => revisit(step + 1)}
                >
                  先跳过
                </button>
              )}
              <button
                type="submit"
                className="primary33"
                disabled={lastMain ? !raw : !answers[step].trim()}
              >
                {lastMain ? "整理成信" : "下一问"}
                <ArrowRight />
              </button>
            </div>
            {lastMain && !raw && (
              <p role="status">先留下一句想说的话，就可以整理成信。</p>
            )}
            {!lastMain &&
              (seconds >= 140 ||
                answers.slice(step + 1).some((a) => a.trim())) &&
              raw && (
                <button className="plain33" type="button" onClick={arrange}>
                  用已聊的内容整理成信
                </button>
              )}
            <p className="fine">
              {step === 0
                ? "每问约 20 秒，留一点时间选图、改信。"
                : lastMain
                  ? step === turns.length - 1
                    ? "聊到这里，看看这封信吧。"
                    : "可以现在整理，也可以再聊几句。"
                  : "想不到可以先跳过，随时能回头改。"}
              <br />
              在本机整理，确认前不保存，刷新会清空草稿。
            </p>
          </form>
        ) : (
          <form
            autoComplete="off"
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
          >
            <fieldset disabled={busy}>
              <h2>
                <label htmlFor="body33">见字如面</label>
              </h2>
              <details className="outline33">
                <summary>
                  {"话题整理　"}
                  {draft.keywords.length
                    ? draft.keywords.join(" · ")
                    : draft.outline.length + " 段回忆"}
                </summary>
                {draft.outline.map(({ name, quote }) => (
                  <div key={name}>
                    <b>{name}</b>
                    <span title={quote}>{quote}</span>
                  </div>
                ))}
              </details>
              <div className="version33">
                <button
                  type="button"
                  aria-pressed={version === "arranged"}
                  onClick={() => {
                    chooseVersion("arranged");
                    agree(false);
                  }}
                >
                  按话题成信
                </button>
                <button
                  type="button"
                  aria-pressed={version === "raw"}
                  onClick={() => {
                    chooseVersion("raw");
                    agree(false);
                  }}
                >
                  逐句原话
                </button>
                {manual && (
                  <button
                    type="button"
                    aria-pressed={version === "manual"}
                    onClick={() => {
                      chooseVersion("manual");
                      agree(false);
                    }}
                  >
                    {manual.source === raw ? "手改稿" : "上次手改稿"}
                  </button>
                )}
                <button
                  type="button"
                  className="plain33"
                  onClick={() => revisit(step)}
                >
                  返回对话
                </button>
              </div>
              {manual && manual.source !== raw && (
                <p className="fine">
                  上次手改稿没有包含最新对话，请选用前核对。
                </p>
              )}
              <div className="writing review33">
                <textarea
                  id="body33"
                  spellCheck={false}
                  autoComplete="off"
                  maxLength={bodyLimit}
                  value={body}
                  onChange={(e) => {
                    changeDraft({ source: raw, text: e.target.value });
                    chooseVersion("manual");
                    agree(false);
                  }}
                />
                <small>
                  {body.length} / {bodyLimit}
                </small>
              </div>
              <div className="recommend33">
                <img alt="" src={pictures[mode].src} />
                <span>
                  第 {active + 1} 张《{pictures[mode].name}》<br />
                  <small>
                    {suggestion.reason
                      ? "从“" + suggestion.reason + "”想到"
                      : "配图助手推荐"}
                    《{pictures[suggestion.id].name}》
                  </small>
                </span>
                {mode !== suggestion.id ? (
                  <button type="button" onClick={() => pick(suggestion.id)}>
                    用推荐图
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      pick(
                        displayOrder[
                          (displayOrder.indexOf(mode) + 1) % displayOrder.length
                        ],
                      )
                    }
                  >
                    换幅插画
                  </button>
                )}
              </div>
              <details className="how33">
                <summary>三个本地助手是怎么整理的？</summary>
                陪聊助手根据上一句追问。整理助手找出话题，摘录原句，分段并补标点。配图助手按正文中的词选图。三者都在浏览器内按规则运行，确认后加密保存整封信、七组问答、图号、印章、字体选择和日期。
              </details>
              <p className="fine consentHint33">
                改信不改变卡片上的原话。
                {filled < 7
                  ? "有 " + (7 - filled) + " 张留白，可翻到该页补写。"
                  : ""}
                {answers.slice(7).some((a) => a.trim())
                  ? "加聊内容只收入整封信。"
                  : ""}
              </p>
              <div className="keys33">
                <label>
                  设置私密口令
                  <input
                    type="password"
                    value={pass}
                    autoComplete="new-password"
                    placeholder="至少 10 个字符"
                    maxLength={128}
                    onChange={(e) => {
                      setPass(e.target.value);
                      agree(false);
                    }}
                  />
                </label>
                <label>
                  再次输入口令
                  <input
                    type="password"
                    autoComplete="new-password"
                    maxLength={128}
                    value={again}
                    onChange={(e) => {
                      repeat(e.target.value);
                      agree(false);
                    }}
                  />
                </label>
              </div>
              <p className="fine">
                {pass && !validPass(pass)
                  ? "口令至少 10 个字符。"
                  : again && again !== pass
                    ? "两次口令不一致。"
                    : "请使用独有的长口令并单独保管，遗失无法找回。"}
              </p>
              <label className="consent33">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => agree(e.target.checked)}
                />
                本人已核对七张明信片的问答、配图和整封信，同意仅加密保存到本机。
              </label>
              <button className="primary33" disabled={!ready}>
                <LockKeyhole />
                {busy ? "正在封存…" : "确认并加密封存"}
              </button>
              <p className="nfcLine33">
                <Nfc />
                封存后生成 NFC 拆信页和写卡文件。
              </p>

              <div role="alert">{message}</div>
            </fieldset>
          </form>
        )}
      </section>
    </>
  );
}
function Reader({ token, demo = false }: { token: string; demo?: boolean }) {
  const [letter, show] = useState<Letter | null>(null),
    [error, say] = useState(""),
    [busy, wait] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const epoch = useRef(0);
  function lock() {
    epoch.current++;
    show(null);
    if (field.current) field.current.value = "";
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden) lock();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", lock);
    window.addEventListener("blur", lock);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", lock);
      window.removeEventListener("blur", lock);
    };
  }, []);
  async function read() {
    if (!field.current || busy) return;
    const n = epoch.current;
    wait(true);
    say("");
    try {
      const result = await unlock(token, field.current.value);
      if (!document.hidden && n === epoch.current) show(result);
    } catch {
      say("无法拆信，请核对口令与卡片链接。");
    } finally {
      if (field.current) field.current.value = "";
      wait(false);
    }
  }
  return (
    <section className={letter ? "reader33 openLetter33" : "reader33 sealed33"}>
      {letter ? (
        <>
          <div className="keepsake33">
            <div className="postal33">
              {letter[3] ? "七张明信片　/　" : ""}给未来的你
            </div>
            {letter[3] ? (
              <Deck
                cards={letter[3]}
                date={letter[0]}
                mark={letter[4]}
                download
                autoPlay
              />
            ) : (
              <img
                src={pictures[letter[1]].src}
                alt={pictures[letter[1]].alt}
              />
            )}
          </div>
          <div className="stationery33">
            <div className="sent33">
              写于 {dateLabel(letter[0])} <span>→</span> 寄往{" "}
              {dateLabel(letter[0], 10)}
            </div>
            <h1>致十年后的我</h1>
            <article>{letter[2]}</article>
            <div className="signed33">
              十年前的你 <b>印</b>
            </div>
            <div className="finish33">
              <button className="primary33" onClick={lock}>
                重新锁定
              </button>
              <button
                className="makeNfc33"
                onClick={() => {
                  lock();
                  location.hash = "write/" + token;
                }}
              >
                <Nfc />
                制作 NFC 卡
              </button>
              <details className="archive">
                <summary>
                  {localFile
                    ? "再次导出离线副本"
                    : "再次导出 NFC 文件或离线副本"}
                </summary>
                <div className="actions">
                  {!localFile && (
                    <button
                      onClick={() =>
                        download(
                          ndef(location.origin + path + "#" + token),
                          "Mark33.ndef",
                          "application/octet-stream",
                        )
                      }
                    >
                      下载 NDEF
                    </button>
                  )}
                  <button
                    onClick={() =>
                      download(
                        offline(token),
                        "Mark33-private.html",
                        "text/html;charset=utf-8",
                      )
                    }
                  >
                    下载离线副本
                  </button>
                </div>
              </details>
            </div>
          </div>
        </>
      ) : (
        <Cover>
          <form
            className="coverAction33"
            autoComplete="off"
            onSubmit={(e) => {
              e.preventDefault();
              void read();
            }}
          >
            <label>
              <span className="visually33">封存口令</span>
              <input
                ref={field}
                placeholder="输入你的封存口令"
                autoComplete="off"
                type="password"
                maxLength={128}
                required
              />
            </label>
            <div role="alert">{error}</div>
            <button disabled={busy}>
              <Mail />
              {busy ? "正在核对…" : "拆信"}
            </button>
            {demo ? (
              <button
                type="button"
                className="sampleFill33"
                onClick={() => {
                  if (field.current) {
                    field.current.value = "sample-33-private";
                    field.current.focus();
                  }
                }}
              >
                虚构示例 · 点此填入口令
              </button>
            ) : (
              <small>仅凭口令拆信 · 离开窗口后自动锁定</small>
            )}
          </form>
        </Cover>
      )}
    </section>
  );
}
export function Page33() {
  const [hash, route] = useState(getToken);
  const [draft, setDraft] = useState(0);
  const [draftId, reset] = useState(0);
  const [selected, select] = useState(() => entries()[0]?.value || "");
  const isToken = (s: string) => /^v[12]\.[\w-]+$/.test(s);
  const explicit = hash.startsWith("write/") ? hash.slice(6) : hash;
  const real = isToken(explicit);
  const current = real ? explicit : selected;
  const view =
    hash.startsWith("write/") && real
      ? "write"
      : real
        ? "read"
        : hash === "write" || hash === "read"
          ? "missing"
          : hash || "compose";
  useEffect(() => {
    const refresh = () => {
      route(getToken());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", refresh);
    return () => window.removeEventListener("hashchange", refresh);
  }, []);
  useEffect(() => {
    if (real && entries().some((m) => m.value === explicit)) select(explicit);
  }, [real, explicit]);
  function saved(value: string) {
    select(value);
    setDraft(0);
    reset((n) => n + 1);
    location.hash = "write/" + value;
  }
  const nfc = current ? "write/" + current : "nfc";
  const open = current || "letter";
  const active =
    view === "write"
      ? "nfc"
      : view === "read"
        ? "letter"
        : view === "example" || view === "play"
          ? "cards"
          : view;
  const menu = [
    {
      name: "compose",
      to: "compose",
      title: draft ? "继续写信" : "写信",
      icon: PenLine,
    },
    {
      name: "cards",
      to: "cards",
      title: "明信片",
      icon: Images,
    },
    ...(draft === 2
      ? [{ name: "review", to: "review", title: "核对", icon: ScrollText }]
      : []),
    {
      name: "nfc",
      to: draft && view !== "read" && view !== "write" ? "prepare" : nfc,
      title: "NFC 写卡",
      icon: Nfc,
    },
    { name: "letter", to: open, title: "拆信", icon: LockKeyhole },
    { name: "inbox", to: "inbox", title: "信箱", icon: Inbox },
  ];
  useEffect(() => {
    document.title =
      (menu.find((m) => m.name === (view === "prepare" ? "nfc" : active))
        ?.title || "致十年后的我") + " · Mark印";
  }, [view, draft]);
  return (
    <div className="mark33">
      <header className="unified33">
        <a href="#compose" className="brand33">
          <span className="logo33">印</span>Mark印<small>时间胶囊</small>
        </a>
        <nav aria-label="项目页面" className="routes33">
          {menu.map(({ name, to, title, icon: Icon }) => (
            <a
              key={name}
              href={"#" + to}
              aria-label={name === "compose" && !draft ? "写一封新信" : title}
              aria-current={
                (view === "prepare" ? "nfc" : active) === name
                  ? "page"
                  : undefined
              }
            >
              <Icon />
              {title}
            </a>
          ))}
        </nav>
      </header>
      <main>
        <Composer
          selected={current}
          key={draftId}
          view={view}
          onDraft={setDraft}
          onSave={saved}
        />
        {view === "inbox" && <Archive page selected={current} />}
        {view === "prepare" && (
          <section className="prepare33">
            <Cover preview>
              <div className="coverAction33">
                <small>拆信封面预览</small>
              </div>
            </Cover>
            <div className="tools33">
              <div className="postal33">
                <Nfc />
                NFC 写卡
              </div>
              <h1>{draft ? "先把这封信封好" : "写一封自己的信"}</h1>
              <p>
                确认问答、配图和口令后，系统会生成这封信专属的拆信页面和写卡文件。
              </p>
              <div className="prepActions33">
                <a href={draft === 2 ? "#review" : "#compose"}>
                  {draft === 2 ? "核对与封存" : "去写信"}
                  <ArrowRight />
                </a>
                {current && <a href={"#write/" + current}>给已封存的信写卡</a>}
                <a href="#nfc">查看写卡示例</a>
              </div>
            </div>
          </section>
        )}
        {view === "nfc" && <NfcExample />}
        {view === "letter" && (
          <NfcExample render={(v) => <Reader token={v} demo />} />
        )}
        {view === "write" && real && (
          <Delivery key={explicit} token={explicit} />
        )}
        {view === "read" && real && <Reader key={explicit} token={explicit} />}
        {![
          "compose",
          "cards",
          "example",
          "play",
          "review",
          "nfc",
          "letter",
          "inbox",
          "prepare",
          "write",
          "read",
        ].includes(view) && (
          <section className="emptyBox33">
            <h2>没有找到这页</h2>
            <a href="#compose">返回写信</a>
          </section>
        )}
      </main>
    </div>
  );
}
