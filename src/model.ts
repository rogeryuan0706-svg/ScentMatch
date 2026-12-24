export type Variant = {
  ml: number;
  cny: number;
  usd: number | null;
  unit: string;
};
export type Perfume = {
  id: string;
  brand: string;
  name_en: string;
  name_cn: string;
  aliases: string[];
  concentration: string;
  release_year: number | null;
  fragrance_family: string;
  main_accords: string[];
  notes: string[];
  top_notes: string[];
  middle_notes: string[];
  base_notes: string[];
  sweetness: number;
  freshness: number;
  warmth: number;
  woodiness: number;
  smokiness: number;
  powderiness: number;
  cleanliness: number;
  greenness: number;
  aquatic: number;
  spiciness: number;
  humidity: number;
  intensity: number;
  sillage: number;
  longevity: number | null;
  uniqueness: number;
  mass_appeal: number | null;
  gender_style: string | null;
  suitable_occasions: string[];
  suitable_seasons: string[];
  climate: string[];
  price_variants: Variant[];
  image_url: string;
  fragrantica_url: string | null;
  fragrantica_rating: number | null;
  fragrantica_votes: number | null;
  data_source: string;
  source_license: string;
  last_updated: string;
  data_confidence: number;
};
export type HistoryItem = {
  id: string;
  rating: number;
  owned: boolean;
  relation: number;
  aspect: string;
};
export type Signal = {
  kind: "喜欢" | "避开" | "场景" | "上限" | "浓淡" | "季节" | "意象";
  value: string;
  level: number;
};
export type Answer = {
  deep?: boolean;
  budget?: string;
  min?: string;
  max?: string;
  flex?: string;
  size?: string;
  likes?: string[];
  stars?: string[];
  avoid?: Record<string, number>;
  known?: HistoryItem[];
  exclude?: string[];
  context?: string[];
  primary?: string;
  season?: string[];
  climate?: string[];
  projection?: number;
  intensity?: number;
  duration?: string;
  unique?: number;
  style?: Record<string, number>;
  moods?: string[];
  persona?: string[];
  gender?: string;
  extra?: string;
  tokens?: Signal[];
  refine?: string[];
  feedback?: Record<string, string[]>;
  byMood?: boolean;
};
export const split = (s: string) => s.split(" ");
export const families = split(
  "柑橘调 花香调 木质调 绿叶调 水生调 美食调 果香调 辛香调 烟熏调 皂感调 琥珀调",
);
export const english = split(
  "Citrus Floral Woody Green Aquatic Gourmand Fruity Spicy Smoky Clean Amber",
);
export const descriptions = split(
  "刚剥开的果皮 清晨的花束 阳光晒过的木头 沾露的嫩叶 海岸的咸风 出炉的甜点 丰盈的果汁 微热的香料 跳动的炉火 晾晒的白衬衫 温热的树脂",
);
export const groups = [
  "佛手柑 柠檬 橙子 葡萄柚 青柠 橘子 柚子 香木橼 苦橙",
  "玫瑰 茉莉 晚香玉 橙花 栀子花 鸢尾 紫罗兰 薰衣草 桂花 铃兰 小苍兰 忍冬 天竺葵 依兰",
  "雪松 檀香 沉香 香根草 广藿香 松木 柏木 柚木 愈创木 桦木",
  "青草 竹子 绿叶 无花果叶 雨水 苔藓 潮湿泥土 森林 茶叶 薄荷 迷迭香",
  "海水 海盐 水汽 矿物感 海风",
  "香草 焦糖 巧克力 咖啡 蜂蜜 牛奶 杏仁 糖果 奶油",
  "桃子 梨 苹果 荔枝 黑加仑 樱桃 芒果 椰子 无花果 菠萝 覆盆子",
  "黑胡椒 生姜 肉桂 豆蔻 藏红花 丁香 粉红胡椒",
  "皮革 烟草 焚香 烟熏 篝火 朗姆酒",
  "白麝香 肥皂 洗衣液 干净床单 沐浴后 洁净皮肤 麝香",
  "琥珀 安息香 乳香 没药 零陵香豆",
].map(split);
export const aliases: Record<string, string> = {
  木头: "木质调",
  木质: "木质调",
  木香: "木质调",
  檀木: "檀香",
  柑橘: "柑橘调",
  花香: "花香调",
  果香: "果香调",
  海洋: "水生调",
  海边: "水生调",
  皂感: "皂感调",
  甜味: "甜",
  甜腻: "甜",
  泥土: "潮湿泥土",
  茶香: "茶叶",
  绿茶: "茶叶",
  红茶: "茶叶",
  西柚: "葡萄柚",
  薰衣草: "薰衣草",
  烟味: "烟熏",
  烟熏感: "烟熏",
  下雨: "雨水",
  雨后: "雨水",
  通勤: "日常通勤",
  上班: "办公室",
  学校里: "学校",
  运动时: "运动",
  冬天: "冬天",
  淡雅: "清淡",
  清爽: "清新",
  香根草: "香根草",
  皮革感: "皮革",
  浓烈花香: "花香调",
  过重的皂感: "皂感调",
  浓重木质感: "木质调",
  过于甜腻: "甜",
  辛辣感: "辛香调",
  奶油感: "奶油",
  海腥感: "海水",
  人工糖果感: "糖果",
  过于成熟厚重: "厚重",
  潮湿泥土感: "潮湿泥土",
};
export function familyOf(note: string) {
  const n = aliases[note] || note;
  return families.includes(n)
    ? n
    : families[groups.findIndex((x) => x.includes(n))];
}
export const dislikes = split(
  "过于甜腻 脂粉感 浓烈花香 烟熏感 皮革感 动物感 药感 潮湿泥土感 海腥感 过重的皂感 奶油感 辛辣感 酒精刺激感 浓重木质感 人工糖果感 过于成熟厚重",
);
export const budgets = split(
  "200元以内 200–400元 400–600元 600–800元 800–1200元 1200–2000元 2000–3000元 3000元以上 预算不限 自定义范围",
);
export const sizes = split("不限容量 小样或旅行装 30ml左右 50ml左右 100ml左右");
export const flexibility = split(
  "严格控制在预算以内 可小幅超出（10%） 喜欢可提高（25%）",
);
export const scenes = split(
  "日常通勤 办公室 学校 商务会议 正式晚宴 日常休闲 约会 聚会 酒吧或夜店 户外旅行 运动 居家 睡前 特殊纪念日 多种场景",
);
export const seasons = split("春天 夏天 秋天 冬天 四季通用");
export const climates = split(
  "炎热潮湿 炎热干燥 温暖舒适 寒冷干燥 阴冷潮湿 空调环境",
);
export const lasting = split(
  "2小时以内 2–4小时 4–6小时 6–8小时 8–12小时 12小时以上 不在意",
);
export const distance = split(
  "只有自己闻到 贴近时闻到 交谈时闻到 路过留下香气 人群中也很明显",
);
export const strength = split("极其清淡 轻盈 适中 浓郁 厚重");
export const individual = split(
  "大众接受 温和有特色 两者平衡 辨识度高 独特小众",
);
export const axes = {
  warmth: "清冷 温暖 冰水与热茶",
  sweetness: "不甜 甜美 无糖茶与蜂蜜",
  humidity: "干燥 湿润 木屑与晨露",
  freshness: "厚重 清新 羊绒与薄纱",
  cleanliness: "野性 干净 荒野与白衬衫",
};
export const moods = [
  ["雨后的北欧森林", 11, "森林 苔藓 柏木", 2, 1, 5, 3],
  ["晒过的白床单", 9, "干净床单 白麝香", 3, 2, 1, 1],
  ["地中海柑橘园", 12, "柑橘调 橙子", 3, 3, 2, 2],
  ["壁炉旁的木质书房", 13, "木质调 烟熏", 5, 3, 1, 4],
  ["海岸带盐的微风", 14, "海盐 海风", 1, 1, 5, 2],
  ["山间云雾茶园", 15, "茶叶 绿叶", 2, 1, 4, 2],
  ["巴黎街角的花店", 16, "花香调 玫瑰", 3, 3, 3, 3],
  ["暖灯下的甜品店", 17, "香草 奶油", 5, 5, 2, 4],
] as const;
export const personalities = split(
  "干净清爽 成熟稳重 温柔亲切 高级优雅 清冷疏离 神秘深邃 自信干练 性感迷人 阳光活力 文艺知性 自由随性 低调内敛 特立独行",
);
export const follow = [
  [
    "干燥的铅笔木屑:雪松",
    "温润的檀木:檀香",
    "潮湿的森林:森林",
    "烟熏木头:烟熏",
    "清冷的松柏:柏木",
  ],
  [
    "柑橘果皮:柑橘调",
    "海洋微风:水生调",
    "洁净皂感:皂感调",
    "绿叶清香:绿叶调",
    "山间茶香:茶叶",
  ],
  [
    "多汁水果:果香调",
    "香草甜:香草",
    "焦糖甜:焦糖",
    "奶油甜:奶油",
    "蜂蜜甜:蜂蜜",
  ],
];
export function followIndex(a: Answer) {
  const f = [...(a.stars || []), ...(a.likes || [])].map(familyOf);
  for (const v of f) {
    const i = [2, 0, 3, 4, 9, 5, 6].indexOf(families.indexOf(v));
    if (i >= 0) return i === 0 ? 0 : i < 5 ? 1 : 2;
  }
  return -1;
}
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\p{Diacritic}\s'’&·°.-]/gu, "")
    .toLowerCase();
export function search(list: Perfume[], query: string) {
  const tokens = query.trim().split(/\s+/).map(normalize);
  return list.filter((p) => {
    const names = [
      p.brand,
      p.name_cn,
      p.name_en,
      p.concentration,
      ...p.aliases,
      ...p.main_accords,
      ...p.notes,
    ].map(normalize);
    const combined = [p.brand, ...p.aliases].flatMap((brand) =>
      [p.name_cn, p.name_en, ...p.aliases].map((n) =>
        normalize(brand + n + p.concentration),
      ),
    );
    return tokens.every(
      (t) =>
        [...names, ...combined].some((term) => term.includes(t)) ||
        (t.length >= 5 && names.some((term) => oneEdit(t, term))),
    );
  });
}
function oneEdit(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return (
    a.slice(i + Number(a.length >= b.length)) ===
    b.slice(i + Number(b.length >= a.length))
  );
}
export function toggle<T>(list: T[] = [], item: T) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}
export const asset = (url: string) =>
  (globalThis as { scentMatchFiles?: Record<string, string> })
    .scentMatchFiles?.[url] ?? url;
export const photo = (i: number) => asset("./note" + i + ".webp");
