export type Postcard = [question: string, answer: string, art: number];
export type Letter = [
  date: string,
  art: number,
  body: string,
  cards?: Postcard[],
  mark?: string,
];
// v2 的固定问题字典仅追加，旧问题不得重排。未收录的问法按原文保存。
export const questionBank: string[] = [
  "今天的哪个瞬间，你想再过一遍？",
  "今天最后一张照片，拍到了什么？",
  "那一刻，心里有没有一句没说出口的话？",
  "如果只留一个细节，你想留住什么？",
  "最近，你在悄悄努力做哪件事？",
  "最近做什么事，会让你忘了看时间？",
  "哪一步走得最辛苦，值得抱抱自己？",
  "做到哪一步，你会对自己说声“不错”？",
  "这段日子，什么给过你一点力气？",
  "最近想谢谢谁？想跟对方说什么？",
  "十年后，你想在怎样的清晨醒来？",
  "你在哪里醒来？窗外有什么声音？",
  "如果十年后有一天完全属于你，你会怎么过？",
  "要是能见到十年后的自己，想轻轻问句什么？",
  "拆开这封信时，你希望自己读到哪句话？",
  "有没有一件小事，希望十年后还在做？",
  "什么习惯值得你带到十年后？",
  "如果计划变了，想怎么安慰那时的自己？",
  "走得慢的时候，哪句话能让你安心？",
  "最后，想和未来的自己约在哪里见面？",
  "要是只能再写一句，想怎么收尾？",
  "听着那段旋律，你想到了什么？",
  "听见雨声时，你最想把这一刻讲给谁听？",
  "那个瞬间，有哪句话你想说却没说出口？",
  "这份味道，让你想起了哪段日子？",
  "那时天是什么颜色？你当时在想什么？",
  "那时候，你最想听到一句什么话？",
  "先不定目标。最近，有哪件小事让你好奇？",
  "有点累的那天，是什么陪你又走了一小段？",
  "练到哪一小段时，你最有成就感？",
  "学得最辛苦的时候，你会怎么让自己喘口气？",
  "最近做的作品里，哪个细节让你最满意？",
  "说起家人，最近有什么进步想讲给他们听？",
  "小时候想做的事，现在还在做哪一件？",
  "最近，你想多留一点时间给什么事？",
  "心里没底的时候，什么能让你安定一点？",
  "这份开心，你最想和谁分享？",
  "十年后，你想和家人怎么度过一个周末？",
  "关于那个地方，你最想问十年后的自己什么？",
  "关于这段旋律，你想问十年后的自己什么？",
  "关于那时的一家人，你最想知道什么？",
  "为了不忘记这件事，你想从明天开始做什么？",
  "换个角度，今天过得怎么样？",
  "最近，哪件小事让你觉得不容易？",
];
function pack(letter: Letter) {
  const cards = letter[3];
  if (!cards) return letter;
  if (
    cards.length !== 7 ||
    cards.some(
      ([q, a, p]) =>
        !q.trim() ||
        q.length > 120 ||
        a.length > 150 ||
        !Number.isInteger(p) ||
        p < 0 ||
        p >= artCount,
    )
  )
    throw Error("请核对七张明信片");
  // 同一句话同时出现在明信片和信里时只存一次，用行号引用整句。
  const body = letter[2],
    pieces: (number | string)[] = [];
  let pos = 0;
  while (pos < body.length) {
    let at = body.length,
      index = -1;
    cards.forEach(([, answer], i) => {
      if (!answer) return;
      const found = body.indexOf(answer, pos);
      if (found >= 0 && found < at) {
        at = found;
        index = i;
      }
    });
    if (at > pos) pieces.push(body.slice(pos, at));
    if (index < 0) break;
    pieces.push(index);
    pos = at + cards[index][1].length;
  }
  const parts = JSON.stringify(pieces).length < body.length + 2 ? pieces : body;
  return [
    letter[0],
    letter[1],
    parts,
    cards.map(([q, a, p]) => {
      const id = questionBank.indexOf(q);
      return [id === -1 ? q : id, a, p];
    }),
    ...(letter[4] ? [letter[4]] : []),
  ];
}
// 七个主问题和最多三次追问，每次至多 150 字，再留出标点、换行和手改空间。
export const bodyLimit = 1600;
export const artCount = 10;
export function compose(answers: string[]) {
  return answers
    .map((s) => s.trim())
    .filter(Boolean)
    .join("\n\n");
}
export function dateLabel(date: string, years = 0) {
  const [y, m, d] = date.split("-").map(Number);
  const day = Math.min(d, new Date(y + years, m, 0).getDate());
  return [
    y + years,
    String(m).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join(".");
}
export function today() {
  const t = new Date();
  return [
    t.getFullYear(),
    String(t.getMonth() + 1).padStart(2, "0"),
    String(t.getDate()).padStart(2, "0"),
  ].join("-");
}
export function validPass(pass: string) {
  return Array.from(pass.trim()).length >= 10;
}
// v1 二进制顺序为 16 字节盐、12 字节随机数、带认证标签的密文。
export async function seal(letter: Letter, pass: string) {
  if (
    !validPass(pass) ||
    !letter[2].trim() ||
    letter[2].length > bodyLimit ||
    !Number.isInteger(letter[1]) ||
    letter[1] < 0 ||
    letter[1] >= artCount
  )
    throw Error("请检查正文、配图和口令");
  const enc = new TextEncoder(),
    salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const material = await crypto.subtle.importKey(
    "raw",
    enc.encode(pass),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 600000 },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"],
  );
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    enc.encode(JSON.stringify(pack(letter))),
  );
  return (
    (letter[3] ? "v2." : "v1.") +
    btoa(String.fromCharCode(...salt, ...iv, ...new Uint8Array(encrypted)))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/, "")
  );
}
// 离线副本复用同一段解密逻辑，函数内不依赖模块变量。
export async function decodeLetter(
  token: string,
  pass: string,
  dictionary: string[],
): Promise<Letter> {
  if (!/^v[12]\.[A-Za-z0-9_-]{60,32000}$/.test(token)) throw Error("无效卡片");
  const bytes = Uint8Array.from(
    atob(token.slice(3).replaceAll("-", "+").replaceAll("_", "/")),
    (c) => c.charCodeAt(0),
  );
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pass),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: bytes.slice(0, 16),
      iterations: 600000,
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );
  const data = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: bytes.slice(16, 28) },
    key,
    bytes.slice(28),
  );
  const letter = JSON.parse(new TextDecoder().decode(data));
  if (token.startsWith("v2.")) {
    if (
      !Array.isArray(letter) ||
      (letter.length !== 4 && letter.length !== 5) ||
      (letter.length === 5 &&
        (typeof letter[4] !== "string" ||
          letter[4].length > 512 ||
          !/^[012](?:T\S|D(?:[0-9a-v]{2})+(?:\.(?:[0-9a-v]{2})+)*)?$/u.test(
            letter[4],
          ))) ||
      !Array.isArray(letter[3]) ||
      letter[3].length !== 7
    )
      throw Error("明信片不完整");
    for (const card of letter[3]) {
      if (!Array.isArray(card) || card.length !== 3)
        throw Error("明信片格式错误");
      if (Number.isInteger(card[0])) card[0] = dictionary[card[0]];
      if (
        typeof card[0] !== "string" ||
        !card[0].trim() ||
        card[0].length > 120 ||
        typeof card[1] !== "string" ||
        card[1].length > 150 ||
        !Number.isInteger(card[2]) ||
        card[2] < 0 ||
        card[2] >= 10
      )
        throw Error("明信片无效");
    }
    if (Array.isArray(letter[2])) {
      let text = "";
      for (const piece of letter[2]) {
        if (typeof piece === "string") text += piece;
        else if (Number.isInteger(piece) && piece >= 0 && piece < 7)
          text += letter[3][piece][1];
        else throw Error("无效内容");
        if (text.length > 1600) throw Error("信件过长");
      }
      letter[2] = text;
    }
  }
  if (
    !Array.isArray(letter) ||
    (!token.startsWith("v2.") && letter.length !== 3) ||
    typeof letter[0] !== "string" ||
    !/^\d{4}-\d\d-\d\d$/.test(letter[0]) ||
    !Number.isInteger(letter[1]) ||
    letter[1] < 0 ||
    letter[1] >= 10 ||
    typeof letter[2] !== "string" ||
    !letter[2].trim() ||
    letter[2].length > 1600
  )
    throw Error("无效内容");
  return letter as Letter;
}
export function unlock(token: string, pass: string) {
  return decodeLetter(token, pass, questionBank);
}
export function ndef(url: string) {
  const prefix = url.startsWith("https://") ? 4 : 3;
  const uri = new TextEncoder().encode(url.slice(prefix === 4 ? 8 : 7));
  const length = uri.length + 1;
  const head =
    length <= 255
      ? [0xd1, 1, length]
      : [0xc1, 1, length >>> 24, length >>> 16, length >>> 8, length];
  return new Uint8Array([...head, 0x55, prefix, ...uri]);
}
