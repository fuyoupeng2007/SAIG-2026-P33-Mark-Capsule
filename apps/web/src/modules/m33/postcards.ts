import { interview, suggestArt, turns } from "./agents.ts";
import type { Postcard } from "./engine.ts";
const defaults = [2, 9, 4, 6, 5, 7, 8];
// 先尊重逐页选图，其次按原话选景，未选的页尽量使用不同的插画。
export function buildCards(
  answers: string[],
  asked: string[],
  choices: (number | null)[],
): Postcard[] {
  const taken = new Set(choices.filter((id): id is number => id != null));
  const images = defaults.map((_, i) => choices[i] ?? -1);
  for (let i = 0; i < 7; i++) {
    const pick = suggestArt(answers[i] ?? "");
    if (images[i] < 0 && pick.score > 0 && !taken.has(pick.id)) {
      images[i] = pick.id;
      taken.add(pick.id);
    }
  }
  return defaults.map((preferred, i) => {
    if (images[i] < 0) {
      images[i] =
        [preferred, ...defaults, 3, 1, 0].find((id) => !taken.has(id)) ??
        preferred;
      taken.add(images[i]);
    }
    return [
      asked[i] || interview(i, answers).question,
      answers[i]?.trim() ?? "",
      images[i],
    ];
  });
}
export const example: Postcard[] = [
  [turns[0][0], "回家的小火车拐了个弯，整片海一下子亮了起来。", 2],
  [turns[1][0], "真想把那片蓝装进口袋，带回去给妈妈看。", 4],
  [turns[2][0], "每天睡前画一小张画。今天，终于敢给天空涂颜色了。", 3],
  [turns[3][0], "有几天画得不太好。这次，我没有把它们撕掉。", 9],
  [turns[4][0], "妈妈把我画歪的那幢小房子，贴在了冰箱最中间。", 5],
  [turns[5][0], "窗外有风，桌上有刚热好的牛奶。画笔还在手边。", 7],
  [turns[6][0], "后来，你有没有带妈妈去看那片海？", 6],
];
