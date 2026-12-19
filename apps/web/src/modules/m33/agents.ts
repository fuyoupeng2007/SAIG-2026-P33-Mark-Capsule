// 三个本地规则智能体只读这一封的内存草稿。提问及主题词不参与正文生成。
export const mainCount = 7;
export const turns = [
  [
    "今天的哪个瞬间，你想再过一遍？",
    "一个声音、一种气味，或是回家路上的一幕。",
    "今天最后一张照片，拍到了什么？",
  ],
  [
    "那一刻，心里有没有一句没说出口的话？",
    "可以试着把当时没说出口的那句话写下来。",
    "如果只留一个细节，你想留住什么？",
  ],
  [
    "最近，你在悄悄努力做哪件事？",
    "比如每天早起十分钟，或是把一首歌练完。",
    "最近做什么事，会让你忘了看时间？",
  ],
  [
    "哪一步走得最辛苦，值得抱抱自己？",
    "说一次想放弃的瞬间，或是刚迈出的一小步。",
    "做到哪一步，你会对自己说声“不错”？",
  ],
  [
    "这段日子，什么给过你一点力气？",
    "一句话、一顿热饭，或者你给自己的小小奖励。",
    "最近想谢谢谁？想跟对方说什么？",
  ],
  [
    "十年后，你想在怎样的清晨醒来？",
    "你在哪里醒来？窗外有什么声音？",
    "如果十年后有一天完全属于你，你会怎么过？",
  ],
  [
    "要是能见到十年后的自己，想轻轻问句什么？",
    "试试从“你还记得……”或“后来……”说起。",
    "拆开这封信时，你希望自己读到哪句话？",
  ],
  [
    "有没有一件小事，希望十年后还在做？",
    "可以是周末散步，也可以是给家里打个电话。",
    "什么习惯值得你带到十年后？",
  ],
  [
    "如果计划变了，想怎么安慰那时的自己？",
    "给未来的自己留一点余地。",
    "走得慢的时候，哪句话能让你安心？",
  ],
  [
    "最后，想和未来的自己约在哪里见面？",
    "留一个只有你自己懂的约定。",
    "要是只能再写一句，想怎么收尾？",
  ],
] as const;
export const emptyReplies = () => turns.map((): string => "");

const cues: [number, RegExp, string][] = [
  [1, /琴|歌|曲子|音乐|旋律/, "听着那段旋律，你想到了什么？"],
  [1, /下雨|雨声|雨点|雨后|落雨/, "听见雨声时，你最想把这一刻讲给谁听？"],
  [
    1,
    /爸爸|妈妈|爷爷|奶奶|家人|外婆|外公|朋友|同学/,
    "那个瞬间，有哪句话你想说却没说出口？",
  ],
  [1, /饭|面包|咖啡|热汤|早餐|奶茶/, "这份味道，让你想起了哪段日子？"],
  [1, /落日|夕阳|晚霞|日出|晨光|天色/, "那时天是什么颜色？你当时在想什么？"],
  [1, /难过|糟糕|疲惫|累了|不开心|失落/, "那时候，你最想听到一句什么话？"],
  [
    3,
    /学不|不会|没想好|不知道|没方向|不确定/,
    "先不定目标。最近，有哪件小事让你好奇？",
  ],
  [
    3,
    /跑步|健身|运动|游泳|骑车|散步/,
    "有点累的那天，是什么陪你又走了一小段？",
  ],
  [3, /练琴|吉他|曲子|歌|钢琴|口琴|乐器/, "练到哪一小段时，你最有成就感？"],
  [
    3,
    /考试|毕业|考研|复习|论文|备考|学习/,
    "学得最辛苦的时候，你会怎么让自己喘口气？",
  ],
  [
    3,
    /画画|剪辑|写作|摄影|拍照|拍片|拍视频|创作/,
    "最近做的作品里，哪个细节让你最满意？",
  ],
  [
    2,
    /爷爷|奶奶|外婆|外公|爸爸|妈妈|家人/,
    "说起家人，最近有什么进步想讲给他们听？",
  ],
  [2, /小时候|童年|以前|从前/, "小时候想做的事，现在还在做哪一件？"],
  [2, /安静|放松|轻松|平静/, "最近，你想多留一点时间给什么事？"],
  [4, /怕|不敢|担心|压力|焦虑|不开心/, "心里没底的时候，什么能让你安定一点？"],
  [4, /开心|喜欢|成就感|终于|成功/, "这份开心，你最想和谁分享？"],
  [
    5,
    /家人|爸爸|妈妈|父母|外婆|爷爷|奶奶/,
    "十年后，你想和家人怎么度过一个周末？",
  ],
  [6, /旅行|城市|海边|回家|家乡/, "关于那个地方，你最想问十年后的自己什么？"],
  [6, /琴|旋律|曲子|歌声/, "关于这段旋律，你想问十年后的自己什么？"],
  [
    6,
    /孩子|父母|爸妈|爸爸|妈妈|奶奶|爷爷/,
    "关于那时的一家人，你最想知道什么？",
  ],
  [7, /还在|坚持|放弃|记得/, "为了不忘记这件事，你想从明天开始做什么？"],
];
export function interview(step: number, answers: string[], alternate = false) {
  const [base, help, other] = turns[step];
  const prev = answers[step - 1]?.trim() || "";
  const match = cues.find(([i, pattern]) => i === step && pattern.test(prev));
  if (!alternate && !prev && (step === 1 || step === 3)) {
    return step === 1
      ? {
          question: "换个角度，今天过得怎么样？",
          help: "一个词，或者一件再平常不过的小事都行。",
        }
      : {
          question: "最近，哪件小事让你觉得不容易？",
          help: "也可以说说你是怎么过来的。",
        };
  }
  const question = alternate ? other : (match?.[2] ?? base);
  // 收尾时回到写信人前面反复提及的事，无须重复给出背景。
  const recurring =
    !alternate && step >= 6 ? sharedWords(answers.slice(0, step))[0] : "";
  if (recurring && (step === 6 || step === 8)) {
    return {
      question,
      help:
        step === 6
          ? "前面几次聊到“" + recurring + "”，可以顺着它问一句。"
          : "也可以从前面聊到的“" + recurring + "”说起。",
    };
  }
  return {
    question,
    help: alternate
      ? "照你自己的意思说，一句话也很好。"
      : match
        ? "顺着刚才那句话，再说一点就好。"
        : help,
  };
}

// 按每一轮的意图归段。额外追问里关于习惯的一问归到第二段。
const topics = [
  { name: "今天的片刻", ids: [0, 1] },
  { name: "眼下的牵挂", ids: [2, 3, 4, 7] },
  { name: "十年后的约定", ids: [5, 6, 8, 9] },
];
const themes: [RegExp, string][] = [
  [/口琴|钢琴|吉他|笛子|琴声|学琴|唱歌|旋律|曲子|一首歌|音乐/, "音乐"],
  [/家人|父母|爸爸|妈妈|奶奶|爷爷|爸妈|弟弟|妹妹|姐姐|哥哥|外婆|家乡/, "家人"],
  [/跑步|马拉松|游泳|球场|锻炼|运动|健身/, "运动"],
  [/创作|画画|写作|摄影|拍照|剪辑|拍视频|画笔/, "创作"],
  [/备考|考研|论文|读书|学习|考试|毕业|上课/, "学业"],
  [/工作|加班|同事|创业|项目/, "工作"],
  [/朋友|友谊|同桌|室友|发小/, "朋友"],
  [/旅行|出发|火车|车站|出差|旅途|远方/, "远行"],
  [/早点睡|休息|睡眠|健康|熬夜|好好吃饭/, "照顾自己"],
  [/猫|小狗|狗狗|毛孩子/, "陪伴"],
  [/焦虑|难过|委屈|担心|紧张|害怕|压力/, "心事"],
  [/开心|快乐|笑了|高兴|惊喜|幸福|满足/, "欢喜"],
];
// 从不同回答中提取重复词，不把通用时间词当作主题。只展示在原句中出现的词。
const tokenizer =
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("zh-CN", { granularity: "word" })
    : null;
function sharedWords(answers: string[]) {
  const counts = new Map<string, number>();
  if (!tokenizer) return [];
  for (const text of answers) {
    const words = new Set<string>();
    for (const { segment, isWordLike } of tokenizer.segment(text)) {
      if (
        !isWordLike ||
        segment.length < 2 ||
        segment.length > 10 ||
        /^(我|你|他|她|它|咱|再|这|那|很|也|才|就|没|不|又|最|还|真|太|都|更|要|想|能|可以|如何|怎么|有点|一直|一些|一段|一次|一个|一种|一首)/u.test(
          segment,
        ) ||
        /^(现在|今天|昨天|明天|最近|每天|十年|以后|未来|自己|他们|你们|我们|这样|一样|一个|这个|那个|一点|已经|还是|就是|还有|一直|因为|所以|想要|希望|时候|可能|觉得|可以|没有|知道|真的|记得|喜欢|什么|终于|那时|想起|当时|如果|开心|然后|事情|当年|一个人|但是|为了|虽然|后来|开始|好好|能够|继续|一起|只要|下班|这么|那么|这里|那里|每周|看到|正在|坚持|很多|所有|应该|能不能|一件|出来|每次|晚上|想想|记住|之前|一点点|下来|出去|只是|发现|一定|特别|一样|愿意|每个|那天|起来|只有|觉得|今天)$/u.test(
          segment,
        )
      )
        continue;
      words.add(segment);
    }
    for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts]
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1])
    .map(([word]) => word);
}
function punctuate(text: string) {
  if (/[。？！…~！?!.,;:，、：；～”’」』）)\]】]$/u.test(text)) return text;
  return (
    text +
    (/(吗|么|呢|几岁|哪里|怎样|如何|多少|什么|有没有|好不好)$/u.test(text)
      ? "？"
      : "。")
  );
}
export function organize(answers: string[]) {
  const parts = topics
    .map(({ name, ids }) => {
      const values = ids.map((i) => answers[i]?.trim()).filter(Boolean);
      const text = values.map(punctuate).join("");
      const labels = themes
        .filter(([pattern]) => pattern.test(text))
        .map(([, label]) => label);
      return { name, values, text, labels };
    })
    .filter((x) => x.values.length);
  const counts = new Map<string, number>();
  for (const part of parts)
    for (const tag of part.labels) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  const labels = [...counts.keys()]
    .sort((a, b) => counts.get(b)! - counts.get(a)!)
    .slice(0, 3);
  const repeated = sharedWords(answers);
  const keywords = [...new Set([...repeated, ...labels])].slice(0, 3);
  // 在每段选择最能串起话题的原句，优先重复出现的线索。无匹配时就保留原话。
  const outline = parts.map(({ name, values }) => {
    const score = (v: string) =>
      themes.reduce(
        (n, [pattern, tag]) =>
          n + (pattern.test(v) ? (counts.get(tag) ?? 0) : 0),
        repeated.some((word) => v.includes(word)) ? 3 : 0,
      );
    const quote = values.reduce((best, v) =>
      score(v) > score(best) ? v : best,
    );
    return { name, quote };
  });
  return { keywords, outline, body: parts.map((p) => p.text).join("\n\n") };
}

// 图片编号与 v1 信件保持一致。只根据原话中的意象提议，采用与否由写信人决定。
const scenes: [number, RegExp][] = [
  [9, /下雨|雨后|小巷|雨伞|雨天|雨声|书店|雨/],
  [5, /初雪|下雪|雪花|冬天|雪|回家|家乡|家人|爸妈/],
  [8, /星星|星空|银河|星河|露营|帐篷|爬山|山顶|流星/],
  [7, /风筝|春天|桃花|樱花|童年|纸鸢|石桥/],
  [4, /麦田|田野|麦浪|骑车|自行车|乡间|跑步|散步|树荫/],
  [6, /灯塔|海边|大海|海浪|海岸|海风|海岛/],
  [2, /火车|列车|高铁|车站|出发|旅行|夏天|远方/],
  [1, /月亮|月光|夜晚|月夜|深夜/],
  [0, /晨光|日出|清晨|湖面|帆船|早起/],
  [3, /写信|台灯|书桌|窗前|读书|练琴|口琴|吉他|咖啡|加班|学习/],
];
export function suggestArt(text: string) {
  const ranked = scenes
    .map(([id, re]) => {
      const hits = text.match(new RegExp(re.source, "g")) ?? [];
      return {
        id,
        reason: hits[0] ?? "",
        score: hits.reduce((n, s) => n + s.length, 0),
      };
    })
    .sort((a, b) => b.score - a.score);
  return ranked[0].score ? ranked[0] : { id: 3, reason: "", score: 0 };
}
