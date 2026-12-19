import {
  useState,
  useEffect,
  useRef,
  type ReactNode,
  type CSSProperties,
} from "react";
import {
  Nfc,
  Download,
  Copy,
  ArrowRight,
  LockKeyhole,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { pictures } from "./gallery";
import { ndef, seal, today } from "./engine";
import { example } from "./postcards";
import { organize } from "./agents";
import { download, offline } from "./backup";
import "./postoffice.css";

const here = location.protocol === "file:";
const isLoopback = ["127.0.0.1", "localhost", "[::1]"].includes(
  location.hostname,
);
const phrase = "sample-33-private";

export function Cover({
  children,
  preview = false,
}: {
  children: ReactNode;
  preview?: boolean;
}) {
  return (
    <div
      className={"harbour33" + (preview ? " miniature33" : "")}
      style={{ "--sea": "url(" + pictures[6].src + ")" } as CSSProperties}
    >
      <div className="night33">
        <div className="skyTitle33">A LETTER TO MY FUTURE SELF</div>
        <h1>致十年后的我</h1>
        <p>有些话，想等十年再说给你听。</p>
        <div className="envelope33" aria-hidden="true">
          <i />
          <b>印</b>
        </div>
        {children}
      </div>
      <small className="ill33">AI 生成 · 插画</small>
    </div>
  );
}
function siteUrl(s: string) {
  try {
    const u = new URL(s.trim());
    if (
      u.protocol !== "https:" ||
      u.username ||
      u.password ||
      ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname) ||
      u.hostname.startsWith("127.") ||
      u.hostname === "0.0.0.0" ||
      u.hash ||
      u.href.length > 2048
    )
      return "";
    return u.href;
  } catch {
    return "";
  }
}
export function NfcExample({
  render,
}: {
  render?: (value: string) => ReactNode;
}) {
  const [value, show] = useState("");
  const [error, warn] = useState(false);
  useEffect(() => {
    let active = true;
    seal(
      [
        today(),
        example[0][2],
        organize(example.map((c) => c[1])).body,
        example,
        "1T念",
      ],
      phrase,
    )
      .then((s) => {
        if (active) show(s);
      })
      .catch(() => warn(true));
    return () => {
      active = false;
    };
  }, []);
  return value ? (
    render ? (
      render(value)
    ) : (
      <Delivery token={value} demo />
    )
  ) : (
    <p role="status">
      {error
        ? "请在本机服务或 HTTPS 页面打开示例。"
        : "正在准备七张示例明信片…"}
    </p>
  );
}
export function Delivery({
  token,
  demo = false,
}: {
  token: string;
  demo?: boolean;
}) {
  const [phone, tab] = useState(here),
    [site, setSite] = useState(""),
    [info, hint] = useState(""),
    [writing, setWriting] = useState(false);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    return () => controller.current?.abort();
  }, []);
  const Reader = (window as any).NDEFReader;
  const link = phone ? siteUrl(site) : location.origin + "/s/33#" + token;
  const bytes = link ? ndef(link) : null;
  const local = !phone && isLoopback;
  function mode(next: boolean) {
    tab(next);
    hint("");
  }
  function savePage() {
    download(offline(token), "index.html", "text/html;charset=utf-8");
    hint("已生成独立拆信页 index.html。口令请另行保管。");
  }
  async function write() {
    if (!link || !Reader || local || writing) return;
    const abort = new AbortController();
    controller.current = abort;
    const timer = setTimeout(() => abort.abort(), 30000);
    try {
      setWriting(true);
      hint("请在 30 秒内把空白卡贴近设备。");
      await new Reader().write(
        { records: [{ recordType: "url", data: link }] },
        { overwrite: false, signal: abort.signal },
      );
      hint("写入完成。请重新碰卡，检查能否拆信。");
    } catch {
      hint("未确认写入。请检查 NFC 权限、卡片容量和空白状态。");
    } finally {
      clearTimeout(timer);
      setWriting(false);
    }
  }
  return (
    <section className="station33">
      <Cover preview>
        <div className="coverAction33">
          <button onClick={() => (location.hash = token)}>
            <LockKeyhole />
            查看锁定页
            <ArrowRight />
          </button>
          <small>
            {demo ? "示例口令  ·  " + phrase : "碰卡后，凭口令拆信"}
          </small>
        </div>
      </Cover>
      <div className="tools33">
        <div className="postal33">
          <Nfc /> {demo ? "虚构样信 · NFC 写卡示例" : "已加密封存 · NFC 写卡"}
        </div>
        <h1>把信寄进 NFC 卡</h1>
        <p className="caption33">
          碰一下卡，输入口令，七张明信片就会依次播放。
        </p>
        <div className="ways33" role="group" aria-label="写卡方式">
          {!here && (
            <button
              disabled={writing}
              aria-pressed={!phone}
              onClick={() => mode(false)}
            >
              {isLoopback ? "本机演示" : "当前站点"}
            </button>
          )}
          <button
            aria-pressed={phone}
            disabled={writing}
            onClick={() => mode(true)}
          >
            手机碰卡
          </button>
        </div>
        {phone ? (
          <div className="site33">
            <strong>1　下载独立拆信页</strong>
            <p>
              把加密的 index.html 放到你信任、手机能打开的 HTTPS
              网站。请先确认允许该网站保存密文。这里不会替你上传。
            </p>
            <button className="paperButton33" onClick={savePage}>
              <Download />
              下载 NFC 页面
            </button>
            <label>
              2　粘贴部署后的页面网址
              <input
                type="url"
                inputMode="url"
                autoComplete="off"
                value={site}
                disabled={writing}
                onChange={(e) => {
                  setSite(e.target.value);
                  hint("");
                }}
                placeholder="https://…/index.html"
              />
            </label>
            {site && !link && (
              <small role="alert">
                请填写可访问的 HTTPS 网址，去掉账号、口令和 # 后的内容。
              </small>
            )}
            {link && (
              <a href={link} target="_blank" rel="noreferrer noopener">
                <ExternalLink /> 写入前打开网址，核对拆信页
              </a>
            )}
          </div>
        ) : (
          <div className="site33">
            <strong>{local ? "已生成本机拆信页" : "已生成加密拆信链接"}</strong>
            <p>
              {local
                ? "这个链接只在这台电脑上有效。要用手机碰卡，请切换到「手机碰卡」。"
                : "卡里只写入加密链接。请先用读卡设备试开这个网址。"}
            </p>
            <input
              aria-label="加密卡片链接"
              readOnly
              value={link}
              onFocus={(e) => e.currentTarget.select()}
            />
          </div>
        )}
        <div className="capacity33">
          <span>NDEF 网址记录</span>
          <b>{bytes ? bytes.length + " 字节" : "等待网址"}</b>
        </div>
        {bytes && (
          <p className="footnote33">
            可用容量需大于 {bytes.length} 字节，另留标签格式开销。
          </p>
        )}
        <div className="export33">
          {Reader && !local && (
            <button
              disabled={!bytes || writing}
              className="solid33"
              onClick={write}
            >
              <Nfc />
              {writing ? "等待碰卡…" : "写入空白卡"}
            </button>
          )}
          <button
            className={!Reader || local ? "solid33" : ""}
            disabled={!bytes || writing}
            onClick={() => {
              if (bytes) {
                download(bytes, "Mark33.ndef", "application/octet-stream");
                hint("已生成 Mark33.ndef，可导入支持 NDEF 的写卡器。");
              }
            }}
          >
            <Download />
            下载 NDEF
          </button>
          <button
            disabled={!bytes || writing}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(link);
                hint("已复制网址。");
              } catch {
                hint("请选中上方网址进行复制。");
              }
            }}
          >
            <Copy />
            复制链接
          </button>
        </div>
        {phone && !Reader && (
          <p className="footnote33">
            当前浏览器不支持直接写卡。用写卡器导入
            NDEF，或把复制的网址写成网址记录。
          </p>
        )}
        <div className="notice33" role="status">
          {info}
        </div>
        <div className="spare33">
          {!phone && (
            <button onClick={savePage}>
              <Download />
              下载 NFC 页面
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
        <small className="safety33">
          <ShieldCheck />
          {demo
            ? "示例不会存入你的信箱。"
            : "请分开保管口令与加密页面，口令无法找回。"}
        </small>
      </div>
    </section>
  );
}
