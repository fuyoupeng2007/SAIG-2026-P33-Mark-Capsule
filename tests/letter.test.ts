import { test } from "node:test";
import assert from "node:assert/strict";
import {
  compose,
  bodyLimit,
  artCount,
  dateLabel,
  seal,
  unlock,
  ndef,
  type Letter,
} from "../apps/web/src/modules/m33/engine.ts";
import {
  mainCount,
  turns,
  interview,
  organize,
  suggestArt,
} from "../apps/web/src/modules/m33/agents.ts";
const letter: Letter = ["2024-02-29", 1, "今天我画了一扇窗。\n\n还在画吗？"];
const password = "only-for-local-test";
test("33 · 只整理原句，十年后的闰日取月底", () => {
  assert.equal(compose([" 今天我画了一扇窗。 ", "", "还在画吗？"]), letter[2]);
  assert.equal(dateLabel(letter[0], 10), "2034.02.28");
});
test("33 · 不接受弱长度、空白或格式损坏", async () => {
  await assert.rejects(seal(letter, "短"));
  await assert.rejects(seal([letter[0], 0, "  "], password));
  await assert.rejects(unlock("v1.bad", password));
});
test("33 · 密文随机化、错误口令和篡改拒绝，配图原文往返", async () => {
  const a = await seal(letter, password),
    b = await seal(letter, password);
  assert.notEqual(a, b);
  assert.deepEqual(await unlock(a, password), letter);
  await assert.rejects(unlock(a, password + "1"));
  await assert.rejects(
    unlock(
      a.slice(0, 50) + (a[50] === "a" ? "b" : "a") + a.slice(51),
      password,
    ),
  );
});
test("33 · NDEF 短长记录边界及 HTTP 和 HTTPS 回读", () => {
  for (const scheme of ["http://", "https://"])
    for (const len of [30, 254, 255, 800]) {
      const rest = "x".repeat(len),
        data = Buffer.from(ndef(scheme + rest));
      const short = len <= 254,
        offset = short ? 3 : 6;
      assert.equal(data[0], short ? 0xd1 : 0xc1);
      assert.equal(data[1], 1);
      assert.equal(short ? data[2] : data.readUInt32BE(2), len + 1);
      assert.equal(data[offset], 85);
      assert.equal(
        (data[offset + 1] === 4 ? "https://" : "http://") +
          data.subarray(offset + 2).toString(),
        scheme + rest,
      );
    }
});

test("33 · 7 问及 3 个延伸问题，跳过后不追问空内容", () => {
  assert.equal(mainCount, 7);
  assert.equal(turns.length, 10);
  assert.equal(new Set(turns.map((t) => t[0])).size, 10);
  assert.match(interview(1, ["桥边有人吹口琴"]).question, /旋律/);
  assert.match(interview(1, ["雨声很轻"]).question, /雨声/);
  assert.doesNotMatch(interview(1, ["雨声很轻"], true).question, /雨声/);
  assert.match(interview(1, [""]).question, /今天过得/);
  assert.match(interview(3, ["", "", "我最近在准备考试"]).question, /喘口气/);
  assert.match(interview(6, ["喜欢陶瓷", "陶瓷", "陶瓷"]).help, /陶瓷/);
});
test("33 · 整理原意，保留否定、不同人的话和任意主题，不把建议塞进信里", () => {
  const replies = [
    "听到口琴声",
    "",
    "我不想参加比赛",
    "想给爷爷吹一首歌。",
    "",
    "听见海浪",
    "你还记得吗",
    "每晚练琴",
    "慢慢来！",
    "海边见",
  ];
  const result = organize(replies);
  assert.equal(result.outline.length, 3);
  assert.ok(result.keywords.includes("音乐"));
  assert.equal(
    result.body,
    "听到口琴声。\n\n我不想参加比赛。想给爷爷吹一首歌。每晚练琴。\n\n听见海浪。你还记得吗？慢慢来！海边见。",
  );
  for (const { quote } of result.outline) assert.ok(replies.includes(quote));
  assert.equal(organize(["", "  "]).body, "");
  assert.equal(organize(["雪花", "雪花"]).body, "雪花。雪花。");
});
test("33 · 按意象推荐，十张图号均可命中", () => {
  const words = [
    "清晨",
    "月光",
    "火车",
    "台灯",
    "麦田",
    "雪花",
    "灯塔",
    "风筝",
    "星空",
    "雨后",
  ];
  assert.equal(words.length, artCount);
  words.forEach((word, i) => {
    assert.equal(suggestArt(word).id, i);
    assert.equal(suggestArt(word).reason, word);
  });
});
test("33 · 十轮长文、特殊字符和配图边界能往返", async () => {
  const body = organize(turns.map(() => "写".repeat(150))).body;
  assert.ok(body.length <= bodyLimit);
  for (const text of [body, "\u0001".repeat(bodyLimit)]) {
    const l: Letter = [letter[0], artCount - 1, text];
    assert.deepEqual(await unlock(await seal(l, password), password), l);
  }
  for (const bad of [artCount, 1.5, -1])
    await assert.rejects(seal([letter[0], bad, "x"], password));
  await assert.rejects(
    seal([letter[0], 3, "字".repeat(bodyLimit + 1)], password),
  );
});

test("33 · 对话里反复出现的具体话题优先于常用表达", () => {
  const a = [
    "雨后的书店特别安静。",
    "我想再等一会儿。",
    "我想学陶瓷。",
    "做陶瓷很费心。",
    "有朋友的鼓励。",
    "在窗边吃早餐。",
    "你学会了吗？",
  ];
  const d = organize(a);
  assert.equal(d.keywords[0], "陶瓷");
  assert.equal(d.outline[1].quote, a[2]);
  assert.match(interview(6, a).help, /陶瓷/);
});

import { buildCards, example } from "../apps/web/src/modules/m33/postcards.ts";
import { questionBank } from "../apps/web/src/modules/m33/engine.ts";
test("33 · 七张自动配图不重复，按手选图和已问过的问法封存，跳过不杜撰", () => {
  const replies = [
    "拐角的灯塔",
    "我看到灯塔",
    "",
    "",
    "下雪了。",
    "看星空",
    "你还好吗？",
    "散步",
    "再试试",
    "明年见",
  ];
  const cards = buildCards(replies, ["当时想起了谁？"], [null, null, null, 2]);
  assert.equal(cards.length, 7);
  assert.equal(cards[0][0], "当时想起了谁？");
  assert.equal(cards[0][2], 6);
  assert.equal(cards[2][1], "");
  assert.equal(cards[3][2], 2);
  assert.equal(new Set(cards.map((c) => c[2])).size, 7);
  assert.ok(!JSON.stringify(cards).includes("明年见"));
  assert.ok(example.every(([q]) => questionBank.includes(q)));
});
test("33 · 逐字还原 v2 七组问答、单独手改的信和七幅图，拒绝错版和损坏卡片", async () => {
  const original = example.map(([, a]) => a);
  const body = organize(original).body;
  for (const value of [
    body,
    body.replace("一小张画", "一幅画"),
    "独立手改稿\n不应该覆盖问答。",
    compose(original),
  ]) {
    const doc: Letter = [letter[0], 2, value, example];
    const t = await seal(doc, password);
    assert.ok(t.startsWith("v2."));
    assert.deepEqual(await unlock(t, password), doc);
    await assert.rejects(unlock(t.replace("v2.", "v1."), password));
  }
  await assert.rejects(seal([letter[0], 2, "信", example.slice(1)], password));
  await assert.rejects(
    seal([letter[0], 2, "信", example.map(([q, a]) => [q, a, 11])], password),
  );
});
test("33 · 极长回答、重复字、标点及未知问法能安全往返", async () => {
  const full = example.map(([, a], i) => "想".repeat(149) + i);
  const doc: Letter = [
    letter[0],
    0,
    "想".repeat(1600),
    buildCards(full, ["<script>并非代码</script>"], []),
  ];
  assert.deepEqual(await unlock(await seal(doc, password), password), doc);
});

test("33 · 三种字形、粘贴字和手写印章跟七张卡一起加密，拒绝损坏的笔画", async () => {
  for (const mark of ["1T念", "2", "0D01uv.1122.019a"]) {
    const doc: Letter = [letter[0], 2, "见字如面", example, mark];
    assert.deepEqual(await unlock(await seal(doc, password), password), doc);
  }
  await assert.rejects(
    unlock(
      await seal([letter[0], 2, "见字如面", example, "0D1.1234"], password),
      password,
    ),
  );
});
