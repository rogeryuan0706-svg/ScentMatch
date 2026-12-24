import test from "node:test";
import assert from "node:assert/strict";
import data from "../data/perfumes.json";
import {
  rank,
  conflicts,
  weights,
  affinity,
  similarity,
  limits,
} from "../src/rank";
import {
  type Answer,
  type Perfume,
  search,
  budgets,
  sizes,
  flexibility,
  families,
  followIndex,
} from "../src/model";
import { parse } from "../src/parse";
import { reviewLink } from "../src/external";
const db: Perfume[] = data;
const item = (id: string) => db.find((p) => p.id === id)!;
const history = (id: string, rating = 5, owned = true) => ({
  id,
  rating,
  owned,
  relation: 0,
  aspect: "",
});
const scenarios: [string, Answer][] = [
  ["木质拒烟", { likes: ["木质调"], avoid: { 烟熏感: 3 } }],
  ["清新拒海", { likes: ["柑橘调", "绿叶调"], avoid: { 水生调: 3 } }],
  ["学生", { budget: budgets[0], context: ["学校"], intensity: 2 }],
  ["办公室贴肤", { projection: 1, context: ["办公室"] }],
  ["强扩散长留香", { projection: 5, duration: "8–12小时" }],
  ["零经验", { moods: ["巴黎街角的花店"] }],
  [
    "跨香调历史",
    { known: [history("di17"), history("pear"), history("ch3", 1)] },
  ],
  ["偏好冲突", { likes: ["香草"], avoid: { 过于甜腻: 3 } }],
  [
    "严格自定义",
    { budget: budgets[9], min: "550", max: "605", size: sizes[2] },
  ],
  ["全部跳过", {}],
  ["缺失留香", { duration: "6–8小时" }],
  ["空集合", { budget: budgets[9], max: "99" }],
  ["睡前", { context: ["睡前"], likes: ["皂感调"] }],
  ["喜甜", { likes: ["香草", "蜂蜜"], style: { sweetness: 5 } }],
  [
    "温暖木香",
    { likes: ["檀香", "木质调"], season: ["冬天"], style: { warmth: 5 } },
  ],
  ["拒花", { likes: ["茶叶"], avoid: { 浓烈花香: 3 } }],
  ["柑橘运动", { likes: ["柑橘调"], context: ["运动"], season: ["夏天"] }],
  ["严控规格", { budget: budgets[4], size: sizes[3] }],
  ["不买同款", { known: [history("rep13")], exclude: ["Demeter", "di8"] }],
  [
    "商务出行",
    { context: ["商务会议", "日常通勤"], primary: "商务会议", size: sizes[1] },
  ],
  ["干净衣物", { moods: ["晒过的白床单"], style: { cleanliness: 5 } }],
  ["中性茶香", { likes: ["茶叶"], unique: 3 }],
  ["雨林", { moods: ["雨后的北欧森林"], style: { humidity: 5 } }],
  ["派对", { context: ["聚会"], intensity: 4, unique: 4 }],
  ["自然补充", { tokens: parse("喜欢木质，不要烟熏，预算800元以内") }],
  ["冷冬", { climate: ["寒冷干燥"], season: ["冬天"], intensity: 4 }],
  ["高端预算", { budget: budgets[7] }],
  ["拒皮革", { avoid: { 皮革感: 3 }, likes: ["雪松"] }],
  ["爱玫瑰", { likes: ["玫瑰"], stars: ["玫瑰"], avoid: { 烟熏感: 3 } }],
  ["海洋", { likes: ["水生调"], projection: 2 }],
  ["小众", { unique: 5, persona: ["特立独行"] }],
  ["烟熏", { likes: ["烟熏调"], avoid: { 脂粉感: 3 } }],
  ["果香", { likes: ["果香调"], stars: ["梨"], context: ["约会"] }],
  ["香料", { likes: ["辛香调"], style: { warmth: 4 } }],
  [
    "强反馈",
    {
      likes: ["木质调"],
      feedback: { di17: ["已经拥有"], lelabo: ["太浓"], ch3: ["不喜欢"] },
    },
  ],
  ["排除全部品牌", { exclude: db.map((p) => p.brand) }],
  ["文字拒甜", { tokens: parse("非常喜欢清爽，完全无法接受甜，不要太浓") }],
  [
    "办公室有历史",
    {
      likes: ["绿叶调"],
      context: ["办公室"],
      known: [history("green"), history("rep10", 2)],
      projection: 2,
    },
  ],
  ["低价正装", { budget: budgets[1], size: sizes[4] }],
  ["海盐旅行装", { likes: ["海盐"], budget: budgets[1], size: sizes[1] }],
];
let selections = 0,
  strict = 0,
  diversity = 0,
  nonempty = 0,
  aversions = 0,
  checks = 0;
const reached = new Set();
for (const [label, a] of scenarios)
  test(label, () => {
    const { top, profile } = rank(db, a);
    assert.deepEqual(top, rank(db, a).top);
    assert.ok(top.length <= 5);
    if (["空集合", "排除全部品牌"].includes(label)) assert.equal(top.length, 0);
    else assert.ok(top.length > 0);
    if (top.length) {
      nonempty++;
      diversity += new Set(top.map((m) => m.p.fragrance_family)).size;
    }
    assert.equal(top.length, new Set(top.map((m) => m.p.id)).size);
    for (const m of top) {
      selections++;
      reached.add(m.p.id);
      assert.ok(m.score === null || (m.score >= 0 && m.score <= 100));
      assert.ok(m.confidence >= 0 && m.confidence <= 100);
      assert.ok(m.reasons.length && m.warnings.length);
      const p = m.p;
      assert.ok(!a.exclude?.includes(p.brand) && !a.exclude?.includes(p.id));
      assert.ok(!a.known?.some((h) => h.owned && h.id === p.id));
      assert.ok(!a.feedback?.[p.id]?.length);
      const [low, high] = limits(a);
      if (low > 0 || isFinite(high)) {
        strict++;
        assert.ok(m.variant && m.variant.cny >= low && m.variant.cny <= high);
      }
      if (a.size) {
        const n = m.variant!.ml;
        assert.ok(
          [
            true,
            n <= 15,
            n >= 25 && n <= 35,
            n >= 45 && n <= 60,
            n >= 90 && n <= 110,
          ][sizes.indexOf(a.size)],
        );
      }
      for (const [note, level] of Object.entries(profile.avoid)) {
        const v = affinity(p, note, true);
        if (level === 3) assert.ok(v < 0.9);
        checks++;
        if (v > 0) {
          aversions++;
          assert.ok(m.warnings.some((w) => w.includes(note)));
        }
      }
      for (const reason of m.reasons) {
        if (reason.startsWith("呼应"))
          assert.ok(
            profile.likes.some(
              (n) => reason.includes(n) && affinity(p, n) >= 0.7,
            ),
          );
        if (reason === "扩散距离符合预期")
          assert.equal(p.sillage, a.projection);
        if (reason.includes("在预算内")) assert.ok(m.variant!.cny <= high);
      }
    }
  });
test("汇总", () =>
  console.log({
    profiles: scenarios.length,
    selections,
    strict,
    nonempty,
    meanFamilies: diversity / nonempty,
    reached: reached.size,
    aversions,
    checks,
  }));
test("权重与跳过", () => {
  assert.equal(
    Object.values(weights).reduce((x, y) => x + y),
    100,
  );
  for (const a of [
    {},
    { budget: budgets[0] },
    { budget: "预算不限" },
    { avoid: { 未知词: 3 } },
  ])
    assert.ok(rank(db, a).top.every((m) => m.score === null));
  assert.deepEqual(Object.keys(rank(db, { likes: ["玫瑰"] }).top[0].parts), [
    "likes",
  ]);
});
test("价格缺失时拒绝严格预算，保留无预算候选", () => {
  const missing = { ...db[0], price_variants: [] };
  assert.equal(rank([missing], { budget: budgets[4] }).top.length, 0);
  assert.equal(rank([missing], {}).top.length, 1);
  assert.equal(rank([missing], { size: sizes[3] }).top.length, 0);
});
test("预算弹性与价格单位", () => {
  const a = { budget: budgets[0], size: sizes[1] };
  assert.equal(rank(db, a).top.length, 0);
  assert.ok(
    rank(db, { ...a, flex: flexibility[1] }).top.every(
      (m) => m.variant!.ml <= 15 && m.variant!.cny <= 220,
    ),
  );
  assert.equal(
    rank([item("jo")], { budget: budgets[1], size: sizes[4] }).top.length,
    0,
  );
});
test("数据不全减少置信度", () => {
  const a = { likes: ["柑橘调"], duration: "6–8小时" };
  const p = item("dior");
  const x = rank([p], a).top[0],
    y = rank([{ ...p, longevity: null }], a).top[0];
  assert.ok(x.confidence > y.confidence && x.score! > y.score!);
});
test("历史相似度对称，同款最高", () => {
  const p = item("di17"),
    q = item("ch10");
  assert.ok(Math.abs(similarity(p, p) - 1) < 1e-6);
  assert.equal(similarity(p, q), similarity(q, p));
  assert.equal(
    rank(db, { known: [history("di17", 5, false)] }).top[0].p.id,
    p.id,
  );
});
test("偏好敏感度", () => {
  const ids = families.map(
    (f) => rank(db, { likes: [f] }).top[0].p.fragrance_family,
  );
  assert.deepEqual(ids, families);
  const a = { likes: ["木质调", "花香调"] };
  const one = (s: string) =>
    rank(db, { ...a, stars: [s] }).top[0].p.fragrance_family;
  assert.notEqual(one("木质调"), one("花香调"));
});
test("动态分支和冲突", () => {
  assert.equal(followIndex({ likes: ["檀香"] }), 0);
  assert.equal(followIndex({ likes: ["茶叶"] }), 1);
  assert.equal(followIndex({ likes: ["奶油"] }), 2);
  assert.ok(conflicts({ likes: ["玫瑰"], avoid: { 浓烈花香: 3 } }).length);
});
test("分级厌恶与次要气味", () => {
  const p = item("di17"),
    s = (degree: number) =>
      rank([p], { likes: ["木质调"], avoid: { 雪松: degree } }).top[0].score!;
  assert.ok(s(1) > s(2) && s(2) > s(3));
  assert.equal(rank([p], { avoid: { 檀香: 3 } }).top.length, 0);
});
test("中文、别名、英文及版本搜索", () => {
  assert.equal(search(db, "香奈儿蔚蓝")[0].id, "ch3");
  assert.equal(search(db, "Le Labo Santal 33")[0].id, "lelabo");
  assert.equal(search(db, "Philosyko")[0].id, "di14");
  assert.equal(search(db, "粉邂逅").length, 2);
  assert.equal(search(db, "粉邂逅 edp")[0].id, "ch19");
});
test("关键词、否定、价格与程度", () => {
  const t = parse(
    "很喜欢雨后森林，但是不要烟熏和甜，不要太浓，预算不超过600元，办公室使用",
  );
  assert.deepEqual(
    t.filter((x) => x.kind === "避开").map((x) => x.value),
    ["烟熏", "甜"],
  );
  assert.ok(
    t.some((x) => x.kind === "喜欢" && x.value === "森林" && x.level === 3),
  );
  for (const value of ["600", "轻盈", "办公室"])
    assert.ok(t.some((x) => x.value === value));
});
test("外部搜索只带产品信息", () => {
  for (const p of db) {
    const link = reviewLink(p);
    assert.ok(new URL(link.href).searchParams.get("q")?.includes(p.name_en));
  }
});
