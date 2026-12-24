import {
  aliases,
  budgets,
  familyOf,
  flexibility,
  lasting,
  moods,
  personalities,
  sizes,
  split,
  strength,
  type Answer,
  type Perfume,
  type Variant,
} from "./model";
export const weights = {
  likes: 25,
  history: 20,
  style: 15,
  context: 10,
  season: 7,
  projection: 7,
  duration: 5,
  unique: 5,
  mood: 4,
  budget: 2,
};
const mean = (xs: number[]) =>
  xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const distinct = <T>(xs: T[]) => [...new Set(xs)];
const near = (a: number, b: number) => clamp(1 - Math.abs(a - b) / 4);
const attr = (p: Perfume, k: string) => p[k as keyof Perfume] as number;
export function limits(a: Answer) {
  const i = budgets.indexOf(a.budget || "");
  const edges = [0, 200, 400, 600, 800, 1200, 2000, 3000, Infinity];
  const lo = i === 9 ? Number(a.min || 0) : edges[i] || 0;
  const hi = i === 9 ? Number(a.max || Infinity) : edges[i + 1] || Infinity;
  return [
    i < 0 || i === 8 ? 0 : lo,
    Math.min(
      i < 0 ? Infinity : hi,
      ...(a.tokens || []).filter((t) => t.kind === "上限").map((t) => +t.value),
    ),
  ];
}
function inputs(a: Answer) {
  const tokens = a.tokens || [];
  const get = (k: string) =>
    tokens.filter((t) => t.kind === k).map((t) => t.value);
  const likes = distinct([
    ...(a.likes || []),
    ...(a.refine || []),
    ...get("喜欢"),
  ]);
  const avoid = { ...a.avoid };
  for (const t of tokens)
    if (t.kind === "避开")
      avoid[t.value] = Math.max(t.level, avoid[t.value] || 0);
  const context = distinct([...(a.context || []), ...get("场景")]);
  const season = distinct([...(a.season || []), ...get("季节")]);
  const images = distinct([...(a.moods || []), ...get("意象")]);
  return {
    likes,
    avoid,
    context,
    season,
    images,
    intensity: a.intensity || strength.indexOf(get("浓淡")[0]) + 1,
  };
}
const dims: Record<string, string> = {
  清新: "freshness",
  干净: "cleanliness",
  甜: "sweetness",
  厚重: "intensity",
  脂粉感: "powderiness",
  烟熏: "smokiness",
  温暖: "warmth",
  湿润: "humidity",
  清冷: "warmth",
  干燥: "humidity",
  森林: "greenness",
  海风: "aquatic",
  水汽: "humidity",
  沐浴后: "cleanliness",
  干净床单: "cleanliness",
  洁净皮肤: "cleanliness",
};
export function affinity(p: Perfume, n: string, negative = false) {
  const note = aliases[n] || n;
  if (p.main_accords.includes(note))
    return note === p.fragrance_family || p.main_accords[0] === note ? 1 : 0.7;
  if (p.notes.includes(note)) return p.notes.indexOf(note) === 0 ? 1 : 0.72;
  if (dims[note]) {
    const v = (attr(p, dims[note]) - 1) / 4;
    return ["清冷", "干燥"].includes(note) ? 1 - v : v;
  }
  const group = familyOf(note);
  if (!negative && p.main_accords.includes(group))
    return group === p.fragrance_family ? 0.5 : 0.32;
  return 0;
}
export function conflicts(a: Answer) {
  const { likes, avoid } = inputs(a);
  return likes.flatMap((l) =>
    Object.keys(avoid)
      .filter(
        (k) =>
          (aliases[l] || l) === (aliases[k] || k) ||
          (aliases[k] || k) === familyOf(l) ||
          ((aliases[k] || k) === "甜" && familyOf(l) === "美食调"),
      )
      .map((k) => [l, k]),
  );
}
const vector = (p: Perfume) =>
  [
    p.sweetness,
    p.freshness,
    p.warmth,
    p.woodiness,
    p.smokiness,
    p.powderiness,
    p.cleanliness,
    p.greenness,
    p.aquatic,
    p.spiciness,
    p.humidity,
    p.intensity,
    p.sillage,
  ].map((x) => x - 1);
export function similarity(p: Perfume, q: Perfume) {
  const x = vector(p),
    y = vector(q);
  const dot = (v: number[], w: number[]) =>
    v.reduce((s, n, i) => s + n * w[i], 0);
  const cos = dot(x, y) / Math.max(1, Math.sqrt(dot(x, x) * dot(y, y)));
  const keys = distinct([
    ...p.main_accords,
    ...q.main_accords,
    ...p.notes,
    ...q.notes,
  ]);
  const w = (r: Perfume, n: string) =>
    r.fragrance_family === n
      ? 3
      : r.main_accords.includes(n)
        ? 2
        : r.notes.includes(n)
          ? 1
          : 0;
  const sum = (op: (x: number, y: number) => number) =>
    keys.reduce((s, k) => s + op(w(p, k), w(q, k)), 0);
  return 0.45 * cos + (0.55 * sum(Math.min)) / Math.max(1, sum(Math.max));
}
const personaDims = split(
  "cleanliness warmth powderiness cleanliness freshness intensity woodiness warmth freshness greenness freshness sillage uniqueness",
);
export const feedbackLabels = split(
  "非常喜欢 比较喜欢 不喜欢 已经拥有 已经闻过 想要尝试 太甜 太浓 太淡 太贵 太普通 太独特 不符合描述",
);
export type Match = {
  p: Perfume;
  score: number | null;
  confidence: number;
  variant?: Variant;
  reasons: string[];
  warnings: string[];
  comparison: string;
  missing: string[];
  parts: Partial<Record<keyof typeof weights, number | null>>;
};
export function rank(db: Perfume[], a: Answer) {
  const { likes, avoid, context, images, season, intensity } = inputs(a);
  const supported = (n: string) => db.some((p) => affinity(p, n, true) > 0);
  const unknown = Object.keys(avoid).filter((n) => !supported(n));
  const negatives = Object.keys(avoid).length - unknown.length;
  const adjusted = Object.values(a.feedback || {})
    .flat()
    .some((t) =>
      ["太甜", "太浓", "太淡", "太普通", "太独特", "太贵"].includes(t),
    );
  const [min, max] = limits(a),
    size = sizes.indexOf(a.size || ""),
    flex = [1, 1.1, 1.25][flexibility.indexOf(a.flex || "")] || 1;
  const ceiling = a.tokens?.some((t) => t.kind === "上限") ? max : max * flex;
  const priced = min > 0 || max < Infinity;
  const histories = [
    ...(a.known || []),
    ...Object.entries(a.feedback || {}).flatMap(([id, t]) => {
      const rating = t.includes("非常喜欢")
        ? 5
        : t.includes("比较喜欢") || t.includes("想要尝试")
          ? 4
          : t.includes("不喜欢")
            ? 1
            : 3;
      return [
        { id, rating, aspect: "", owned: t.includes("已经拥有"), relation: 1 },
      ];
    }),
  ];
  const refs = histories.flatMap((h) => {
    const q = db.find((r) => r.id === h.id);
    return q && h.rating !== 3 ? [{ h, q }] : [];
  });
  const issues = conflicts(a).length;
  const candidates: Match[] = [];
  const filtered = { excluded: 0, avoid: 0, size: 0, budget: 0, weak: 0 };
  for (const p of db) {
    const fb = a.feedback?.[p.id] || [];
    if (
      a.exclude?.some((v) => v === p.brand || v === p.id) ||
      histories.some((h) => h.id === p.id && (h.owned || h.rating <= 2)) ||
      fb.some((s) => feedbackLabels.slice(6).includes(s))
    ) {
      filtered.excluded++;
      continue;
    }
    const warnings: string[] = [],
      reasons: string[] = [],
      missing: string[] = [];
    let penalty = 0,
      blocked = false;
    for (const [n, degree] of Object.entries(avoid)) {
      const v = affinity(p, n, true);
      if (!v) continue;
      const evidence =
        p.data_confidence *
        (dims[aliases[n] || n] && !p.notes.includes(aliases[n] || n)
          ? 0.91
          : 1);
      if (degree === 3 && v >= 0.9 && evidence >= 0.74) {
        blocked = true;
        break;
      }
      penalty += [0, 0.1, 0.29, 0.53][degree] * v * evidence;
      warnings.push("可能带有你排斥的「" + n + "」");
    }
    if (blocked) {
      filtered.avoid++;
      continue;
    }
    const fits = p.price_variants.filter(
      ({ ml }) =>
        size <= 0 ||
        [
          false,
          ml <= 15,
          ml >= 25 && ml <= 35,
          ml >= 45 && ml <= 60,
          ml >= 90 && ml <= 110,
        ][size],
    );
    if (size > 0 && !fits.length) {
      filtered.size++;
      continue;
    }
    const variant = fits
      .filter((v) => v.cny >= min && v.cny <= ceiling)
      .sort(
        (x, y) => Number(x.ml <= 15) - Number(y.ml <= 15) || x.cny - y.cny,
      )[0];
    if (priced && !variant) {
      filtered.budget++;
      continue;
    }
    const parts: Match["parts"] = {};
    const matched = likes.filter((n) => affinity(p, n) >= 0.7);
    if (likes.length) {
      const values = likes.map((n) => {
        const level =
          a.tokens?.find((t) => t.kind === "喜欢" && t.value === n)?.level ?? 2;
        const broader = likes.some(
          (child) => child !== n && familyOf(child) === n,
        );
        return {
          v: affinity(p, n),
          w:
            (broader ? 0.5 : 1) *
            (a.stars?.includes(n) ? 2 : [0, 0.6, 1, 1.7][level]),
        };
      });
      const avg =
        values.reduce((s, x) => s + x.v * x.w, 0) /
        values.reduce((s, x) => s + x.w, 0);
      parts.likes = 0.55 * avg + 0.45 * Math.max(...values.map((x) => x.v));
      if (matched.length) reasons.push("呼应你喜欢的" + matched.join("、"));
      else if (parts.likes > 0)
        reasons.push(
          "以" +
            p.notes[0] +
            "呈现与「" +
            likes.filter((n) => affinity(p, n) > 0).join("、") +
            "」相近的气味",
        );
      else warnings.push("未直接命中你偏爱的气味");
    }
    let comparison = "";
    if (refs.length) {
      const terms = refs.map(({ q, h }) => {
        let sim = similarity(p, q);
        const notes = (
          {
            前调: q.top_notes,
            中调: q.middle_notes,
            尾调: q.base_notes,
          } as Record<string, string[]>
        )[h.aspect];
        const key = (
          { 清爽: "freshness", 温暖: "warmth", 扩散: "sillage" } as Record<
            string,
            string
          >
        )[h.aspect];
        if (h.rating > 3) {
          if (notes?.length)
            sim =
              sim * 0.5 + 0.5 * Math.max(...notes.map((n) => affinity(p, n)));
          else if (key)
            sim = 0.5 * sim + 0.5 * near(attr(p, key), attr(q, key));
          if (h.relation === 2)
            sim =
              sim * 0.6 +
              0.4 *
                mean([
                  near(p.freshness, q.freshness),
                  near(p.warmth, q.warmth),
                  near(p.sweetness, q.sweetness),
                ]);
          if (!comparison) {
            const overlap = p.main_accords.filter((x) =>
              q.main_accords.includes(x),
            );
            comparison =
              p.id === q.id
                ? "这是你喜欢过的同一版本。"
                : "与「" +
                  q.name_cn +
                  "」" +
                  (overlap.length
                    ? "都有" + overlap.join("、")
                    : "的香调不同") +
                  "，" +
                  (p.intensity === q.intensity
                    ? "浓淡相近"
                    : p.intensity > q.intensity
                      ? "这款更浓郁"
                      : "这款更轻盈") +
                  "。";
          }
        }
        const v =
          h.rating < 3
            ? 1 - sim
            : h.relation === 3
              ? 1 - sim
              : h.relation === 1
                ? 1 - Math.abs(0.72 - sim)
                : sim;
        return { v, w: Math.abs(h.rating - 3) };
      });
      parts.history =
        terms.reduce((s, t) => s + t.v * t.w, 0) /
        terms.reduce((s, t) => s + t.w, 0);
      if (parts.history > 0.68) reasons.push("符合你对过往用香的取舍");
    }
    const style = Object.entries(a.style || {});
    if (style.length) {
      parts.style = mean(style.map(([k, v]) => near(attr(p, k), v)));
      const exact = style
        .filter(([k, v]) => attr(p, k) === v)
        .map(
          ([k]) =>
            ({
              warmth: "冷暖",
              sweetness: "甜度",
              humidity: "湿润度",
              freshness: "清新度",
              cleanliness: "洁净感",
            })[k],
        );
      if (exact.length) reasons.push(exact.join("、") + "与你的选择一致");
    }
    if (context.length) {
      const matches = context.filter((x) => p.suitable_occasions.includes(x));
      const match = (x: string) =>
        matches.includes(x)
          ? 1
          : ["办公室", "学校", "睡前"].includes(x) && p.sillage >= 4
            ? 0
            : 0.27;
      parts.context = mean(
        [...context, ...(a.primary ? [a.primary] : [])].map(match),
      );
      if (matches.length) reasons.push("适合" + matches.join("、"));
      if (a.primary && !matches.includes(a.primary))
        warnings.push("主要场景「" + a.primary + "」并非这款的强项");
    }
    const env = [...season, ...(a.climate || [])];
    if (env.length) {
      const good = env.filter((x) =>
        [...p.suitable_seasons, ...p.climate].includes(x),
      );
      parts.season = 0.22 + (0.78 * good.length) / env.length;
      if (good.length) reasons.push("适合" + good.join("、"));
    }
    if (a.projection || intensity) {
      parts.projection = mean([
        ...(a.projection ? [near(a.projection, p.sillage)] : []),
        ...(intensity ? [near(intensity, p.intensity)] : []),
      ]);
      if (a.projection === p.sillage) reasons.push("扩散距离符合预期");
      else if (a.projection && a.projection < p.sillage)
        warnings.push("扩散可能比预期明显");
      if (intensity === p.intensity)
        reasons.push("浓淡正好是你选择的「" + strength[intensity - 1] + "」");
      else if (intensity && Math.abs(intensity - p.intensity) >= 2)
        warnings.push(
          "可能比预想中更" + (intensity < p.intensity ? "浓郁" : "清淡"),
        );
    }
    const duration = lasting.indexOf(a.duration || "");
    if (duration >= 0 && duration < 6) {
      parts.duration =
        p.longevity === null
          ? null
          : clamp(1 - Math.abs(p.longevity - duration) / 5);
      if (p.longevity === null) missing.push("留香时长");
      else if (p.longevity < duration) warnings.push("留香可能偏短");
      else reasons.push("品牌给出的留香区间达到你的预期");
    }
    if (a.unique) {
      parts.unique = near(p.uniqueness, a.unique);
      if (a.unique === p.uniqueness) reasons.push("辨识度符合预期");
    }
    const imagery = moods
      .filter((m) => images.includes(m[0]))
      .map(([name, , notes, w, s, h, i]) => {
        const v =
          0.6 * Math.max(...split(notes).map((n) => affinity(p, n))) +
          0.4 *
            mean([
              near(w, p.warmth),
              near(s, p.sweetness),
              near(h, p.humidity),
              near(i, p.intensity),
            ]);
        if (v >= 0.71) reasons.push("让人联想到「" + name + "」");
        return v;
      });
    const traits = (a.persona || []).map((t) =>
      near(
        attr(p, personaDims[personalities.indexOf(t)]),
        t === "低调内敛" ? 1 : 4,
      ),
    );
    if (traits.length || imagery.length)
      parts.mood = mean([...imagery, ...traits]);
    if (priced && variant) {
      parts.budget = variant.cny <= max ? 1 : 0.52;
      if (variant.cny > max) warnings.push("超出首选预算，但在允许范围内");
      else reasons.push(variant.ml + " ml 在预算内");
    }
    let weight = 0,
      total = 0,
      coverage = 0;
    for (const k of Object.keys(parts) as (keyof typeof weights)[]) {
      const w = weights[k],
        v = parts[k];
      weight += w;
      total += w * (v ?? 0.3);
      if (v != null) coverage += w;
    }
    for (const [id, tags] of Object.entries(a.feedback || {})) {
      const q = db.find((q) => q.id === id);
      for (const [label, k, dir] of [
        ["太甜", "sweetness", 1],
        ["太浓", "intensity", 1],
        ["太淡", "intensity", -1],
        ["太普通", "uniqueness", -1],
        ["太独特", "uniqueness", 1],
      ] as const) {
        if (q && tags.includes(label))
          penalty += 0.15 * clamp(0.65 + dir * (p[k] - q[k]) * 0.3);
      }
      if (
        q &&
        tags.includes("太贵") &&
        variant &&
        q.price_variants.length &&
        variant.cny >= Math.min(...q.price_variants.map((x) => x.cny))
      )
        penalty += 0.19;
    }
    // A budget alone is a filter. It provides no evidence of taste.
    const signal =
      coverage > (priced ? weights.budget : 0) || negatives || adjusted;
    const score = signal
      ? Math.round(
          100 *
            clamp(
              (coverage > (priced ? weights.budget : 0)
                ? total / weight
                : 0.55) - penalty,
            ),
        )
      : null;
    if (score !== null && (score < 24 || penalty > 0.56)) {
      filtered.weak++;
      continue;
    }
    const confidence = !signal
      ? 0
      : Math.round(
          100 *
            clamp(
              (0.08 +
                coverage * 0.009 +
                Math.min(0.12, negatives * 0.04) +
                (refs.length ? 0.05 : 0)) *
                p.data_confidence *
                (weight ? 0.5 + (0.5 * coverage) / weight : 1) *
                (issues ? 0.78 : 1),
            ),
        );
    if (negatives && !warnings.some((w) => w.startsWith("可能带有")))
      reasons.push("已知主调未命中你的排斥项");
    if (traits.length && Math.max(...traits) >= 0.75)
      reasons.push(
        "气质接近你选择的「" +
          a.persona![traits.indexOf(Math.max(...traits))] +
          "」",
      );
    if (!reasons.length)
      reasons.push(
        "以" + p.notes.slice(0, 2).join("、") + "为线索，供试香探索",
      );
    if (!warnings.length) {
      const concern =
        p.sillage >= 4
          ? "扩散较明显，室内可以少喷"
          : p.sweetness >= 4
            ? "甜度偏高，炎热天气可能会觉得腻"
            : p.smokiness >= 3
              ? "留意其中的烟熏气息"
              : p.powderiness >= 3
                ? "试香时留意脂粉感"
                : p.sillage <= 2
                  ? "偏贴肤，远处可能不易察觉"
                  : "先确认你是否喜欢" + p.notes[0] + "的存在感";
      warnings.push(concern);
    }
    candidates.push({
      p,
      variant,
      score,
      confidence,
      reasons,
      warnings,
      comparison,
      parts,
      missing,
    });
  }
  // MMR: preserve the best result, then discount overlap within the chosen set.
  const top: Match[] = [];
  while (candidates.length && top.length < 5) {
    const value = (x: Match) =>
      (x.score ?? 0) -
      13 * Math.max(0, ...top.map((y) => similarity(x.p, y.p)));
    const pick = candidates.reduce((best, x) =>
      value(x) > value(best) ? x : best,
    );
    top.push(pick);
    candidates.splice(candidates.indexOf(pick), 1);
  }

  return { top, filtered, unknown, profile: inputs(a), issues };
}
