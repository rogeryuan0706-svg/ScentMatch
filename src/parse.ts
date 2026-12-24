import {
  aliases,
  families,
  groups,
  scenes,
  seasons,
  moods,
  type Signal,
} from "./model";
const words = [
  ...new Set([
    ...Object.keys(aliases),
    ...families,
    ...groups.flat(),
    ...scenes,
    ...seasons,
    ...moods.map((m) => m[0]),
    "甜",
    "清新",
    "浓",
    "浓烈",
    "清淡",
    "厚重",
    "温暖",
    "清冷",
    "湿润",
    "干燥",
    "干净",
    "脂粉感",
  ]),
].sort((a, b) => b.length - a.length);
// Local dictionary only. Start a new polarity scope after punctuation or an explicit verb.
export function parse(text: string): Signal[] {
  const result: Signal[] = [];
  for (const phrase of text.split(/[，。；,.;！!但却\n]/)) {
    let negative = false,
      level = 2;
    const regex = new RegExp(
      [
        "完全无法接受",
        "非常讨厌",
        "不太喜欢",
        "不能接受",
        "不喜欢",
        "不希望",
        "不想要",
        "不要",
        "排斥",
        "讨厌",
        "避免",
        "拒绝",
        "很喜欢",
        "偏爱",
        "喜欢",
        "想要",
        "希望",
        "一点",
        "稍微",
        "特别",
        "非常",
        "不超过",
        "不",
        ...words,
      ].join("|"),
      "gu",
    );
    for (const [w] of phrase.matchAll(regex)) {
      if (w === "不超过") continue;
      if (/^(完全无法接受|非常讨厌|不能接受|拒绝)$/.test(w)) {
        negative = true;
        level = 3;
        continue;
      }
      if (w === "不太喜欢") {
        negative = true;
        level = 1;
        continue;
      }
      if (/^(不|排斥|讨厌|避免)/.test(w)) {
        negative = true;
        level = 2;
        continue;
      }
      if (/^(很喜欢|偏爱|喜欢|想要|希望)$/.test(w)) {
        negative = false;
        level = w === "很喜欢" ? 3 : 2;
        continue;
      }
      if (["一点", "稍微", "特别", "非常"].includes(w)) {
        level = ["一点", "稍微"].includes(w) ? 1 : 3;
        continue;
      }
      const value = aliases[w] || w;
      if (["浓", "浓烈", "清淡"].includes(value)) {
        result.push({
          kind: "浓淡",
          value: (value === "清淡") !== negative ? "轻盈" : "浓郁",
          level,
        });
        continue;
      }
      const kind = scenes.includes(value)
        ? "场景"
        : seasons.includes(value)
          ? "季节"
          : moods.some((m) => m[0] === value)
            ? "意象"
            : "喜欢";
      if (negative && kind !== "喜欢") continue;
      result.push({ kind: negative ? "避开" : kind, value, level });
    }
    const price = phrase.match(
      /(?:不超过|最多|上限|预算[是约为]?|控制在)\s*[¥￥]?\s*(\d{1,6})|(\d{1,6})\s*元?以内/,
    );
    if (price)
      result.push({ kind: "上限", value: price[1] || price[2], level: 3 });
  }
  return result.filter(
    (s, i) =>
      result.findIndex((t) => t.kind === s.kind && t.value === s.value) === i,
  );
}
