import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Star,
  X,
  Search,
} from "lucide-react";
import {
  axes,
  budgets,
  climates,
  dislikes,
  distance,
  descriptions as descriptionsLocal,
  families,
  flexibility,
  follow,
  followIndex,
  groups,
  individual,
  lasting,
  moods,
  personalities,
  photo,
  scenes,
  search,
  seasons,
  sizes,
  split,
  strength,
  toggle,
  type Answer,
  type Perfume,
} from "./model";
import { parse } from "./parse";
import { conflicts } from "./rank";
const titles = {
  budget: "你愿意为一瓶香水花多少钱？",
  likes: "哪些味道会让你感到愉悦？",
  avoid: "哪些气味会让你不舒服？",
  known: "有印象深刻的香水吗？",
  context: "你通常会在哪里用香？",
  season: "你会在什么环境下用香？",
  projection: "你希望别人多远能闻到它？",
  duration: "希望香气陪你多久？",
  unique: "你希望这款香水有多个性？",
  style: "你喜欢怎样的气味质感？",
  moods: "你想走进哪幅画面？",
  persona: "希望香气为你增添什么气质？",
  extra: "还有想补充的细节吗？",
  refine: "哪种气息更打动你？",
  conflict: "这些喜好有些重叠，想保留哪边？",
};
type Step = keyof typeof titles;
function steps(a: Answer) {
  const order: Step[] = ["budget", "likes"];
  if (a.deep && followIndex(a) >= 0) order.push("refine");
  if (a.byMood) order.push("moods");
  order.push("avoid", "known", "context");
  if (a.deep) order.push("season");
  order.push("projection");
  if (a.deep) order.push("duration", "unique", "style");
  if (!a.byMood) order.push("moods");
  if (a.deep) order.push("persona", "extra");
  return order;
}
export function Options({
  items,
  selected,
  onPick,
  disabled = false,
}: {
  items: readonly string[];
  selected?: string[] | string;
  onPick: (s: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="chips">
      {items.map((s) => {
        const chosen =
          typeof selected === "string"
            ? s === selected
            : selected?.includes(s) || false;
        return (
          <button
            key={s}
            type="button"
            disabled={disabled && !chosen}
            aria-pressed={chosen}
            onClick={() => onPick(s)}
          >
            {chosen && <Check size={15} />}
            {s}
          </button>
        );
      })}
    </div>
  );
}
function Scale({
  labels,
  value,
  onPick,
  label,
}: {
  labels: string[];
  value?: number;
  onPick: (n?: number) => void;
  label: string;
}) {
  return (
    <div className="scale">
      <div className="spread">
        <b>{label}</b>
        <button className="link" onClick={() => onPick()}>
          {value ? labels[value - 1] + " ×" : "无偏好"}
        </button>
      </div>
      <input
        aria-label={label}
        aria-valuetext={value ? labels[value - 1] : "无偏好"}
        type="range"
        min={1}
        max={5}
        value={value ?? 3}
        onChange={(e) => onPick(+e.target.value)}
        onClick={(e) => onPick(+e.currentTarget.value)}
      />
      <div className="spread">
        {labels.map((s, i) => (
          <button
            key={i}
            onClick={() => onPick(i + 1)}
            className={value === i + 1 ? "active" : ""}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
export function Finder({
  db,
  select,
}: {
  db: Perfume[];
  select: (p: Perfume) => void;
}) {
  const [q, set] = useState("");
  const found = search(db, q);
  return (
    <>
      <label className="search">
        <Search size={19} />
        <input
          value={q}
          onChange={(e) => set(e.target.value)}
          placeholder="输入品牌、香水名或别名，如 蔚蓝"
        />
      </label>
      {q.trim() && (
        <div className="found">
          {found.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                select(p);
                set("");
              }}
            >
              {p.brand} · {p.name_cn} · {p.name_en} ({p.concentration})
            </button>
          ))}
          {!found.length && <p>暂未收录这款香水，可以换个关键词或跳过。</p>}
        </div>
      )}
    </>
  );
}
export function Quiz({
  initial,
  db,
  finish,
  exit,
}: {
  initial: Answer;
  db: Perfume[];
  finish: (a: Answer) => void;
  exit: () => void;
}) {
  const [a, set] = useState(initial),
    [index, move] = useState(0),
    [custom, type] = useState(""),
    [review, show] = useState(false);
  const update = (patch: Answer) => set({ ...a, ...patch });
  const order = steps(a),
    step: Step = review ? "conflict" : order[index];
  const clashes = conflicts(a);
  const back = () => {
    if (review) {
      move(order.length - 1);
      show(false);
    } else if (index) move(index - 1);
    else exit();
    window.scrollTo(0, 0);
  };
  function advance(skip = false) {
    const b = { ...a };
    if (skip && !review) {
      const clear: Partial<Record<Step, (keyof Answer)[]>> = {
        budget: ["min", "max", "flex", "size"],
        likes: ["stars", "refine", "byMood"],
        context: ["primary"],
        season: ["climate"],
        projection: ["intensity"],
        extra: ["tokens"],
        known: ["exclude"],
      };
      for (const key of [step, ...(clear[step] || [])])
        delete b[key as keyof Answer];
      set(b);
    }
    if (review) finish(b);
    else if (index === steps(b).length - 1) {
      if (conflicts(b).length) show(true);
      else finish(b);
    } else move(index + 1);
    window.scrollTo(0, 0);
  }
  const many = (
    k:
      | "likes"
      | "refine"
      | "season"
      | "climate"
      | "context"
      | "persona"
      | "exclude",
    opts: string[],
  ) => (
    <Options
      items={opts}
      selected={a[k]}
      onPick={(s) => {
        const values = toggle(a[k], s);
        update({
          [k]: values,
          ...(k === "likes"
            ? {
                stars: a.stars?.filter((v) => values.includes(v)),
                refine: [],
                byMood: false,
              }
            : k === "context"
              ? {
                  primary: values.includes(a.primary || "")
                    ? a.primary
                    : values[0],
                }
              : {}),
        });
      }}
    />
  );
  const one = (k: "budget" | "size" | "flex" | "duration", opts: string[]) => (
    <Options
      items={opts}
      selected={a[k]}
      onPick={(s) => update({ [k]: a[k] === s ? undefined : s })}
    />
  );
  const selected = a.likes || [],
    bans = a.avoid || {},
    known = a.known || [],
    tags = a.moods || [];
  function ban(s: string, n = 2) {
    const next = { ...bans };
    if (n) next[s] = n;
    else delete next[s];
    update({ avoid: next });
  }
  let content: ReactNode;
  const invalid =
    step === "budget" &&
    a.budget === budgets[9] &&
    ((!a.min && !a.max) ||
      Number(a.min || 0) > Number(a.max || Infinity) ||
      Number(a.min || 0) < 0);
  switch (step) {
    case "budget":
      content = (
        <>
          <p>按单瓶人民币参考价筛选，海外标价按汇率快照折算。</p>
          {one("budget", budgets)}
          {a.budget === budgets[9] && (
            <div className="pair">
              {(["min", "max"] as const).map((k, i) => (
                <input
                  key={k}
                  type="number"
                  min={0}
                  placeholder={i ? "最高价（元）" : "最低价（元）"}
                  value={a[k] || ""}
                  onChange={(e) => update({ [k]: e.target.value })}
                />
              ))}
            </div>
          )}
          {invalid && (
            <p role="alert">请填写有效的范围，最低价不能高于最高价。</p>
          )}
          {a.budget && a.budget !== budgets[8] && (
            <>
              <h3>预算弹性</h3>
              <Options
                items={flexibility}
                selected={a.flex || flexibility[0]}
                onPick={(flex) => update({ flex })}
              />
            </>
          )}
          <h3>希望购买的容量</h3>
          {one("size", sizes)}
          <p>只匹配已核实的规格，小样与旅行装单独计算。价格不含运费及税费。</p>
        </>
      );
      break;
    case "likes":
      content = (
        <>
          <p>可多选香调，展开挑选具体气味。选好后点星标，标记特别喜欢。</p>
          {selected.length > 0 && (
            <div className="chips favorites">
              {selected.map((n) => (
                <button
                  key={n}
                  aria-pressed={!!a.stars?.includes(n)}
                  onClick={() => update({ stars: toggle(a.stars, n) })}
                >
                  <Star
                    size={14}
                    fill={a.stars?.includes(n) ? "currentColor" : "none"}
                  />
                  {n}
                </button>
              ))}
            </div>
          )}
          <div className="familyOptions">
            {families.map((f, i) => (
              <div key={f}>
                <button
                  className="familyBtn"
                  aria-pressed={selected.includes(f)}
                  onClick={() =>
                    update({
                      likes: toggle(selected, f),
                      stars: a.stars?.filter((n) => n !== f),
                      refine: [],
                      byMood: false,
                    })
                  }
                >
                  <img src={photo(i)} alt="" />
                  <span>
                    {f}
                    <small>{descriptionsLocal[i]}</small>
                  </span>
                  {selected.includes(f) && <Check size={16} />}
                </button>
                <details>
                  <summary>
                    挑选具体气味 <ChevronDown size={14} />
                  </summary>
                  {many("likes", groups[i])}
                </details>
              </div>
            ))}
          </div>
          <button
            className="link"
            aria-pressed={!!a.byMood}
            onClick={() => update({ byMood: !a.byMood })}
          >
            {a.byMood
              ? "✓ 下一题通过画面选择"
              : "不熟悉香料，想先通过生活画面描述"}
          </button>
        </>
      );
      break;
    case "refine": {
      const choices = follow[followIndex(a)];
      content = (
        <>
          <p>根据你刚才选择的香调，挑选更接近的感觉。可多选。</p>
          <Options
            items={choices.map((s) => s.split(":")[0])}
            selected={choices
              .filter((s) => a.refine?.includes(s.split(":")[1]))
              .map((s) => s.split(":")[0])}
            onPick={(s) =>
              update({
                refine: toggle(
                  a.refine,
                  choices.find((c) => c.startsWith(s))!.split(":")[1],
                ),
              })
            }
          />
        </>
      );
      break;
    }
    case "avoid":
      content = (
        <>
          <p>
            可多选。完全无法接受的主导气味会优先排除。此功能无法判断过敏风险。
          </p>
          <Options
            items={dislikes}
            selected={Object.keys(bans)}
            onPick={(s) => ban(s, bans[s] ? 0 : 2)}
          />
          <form
            className="pair"
            onSubmit={(e) => {
              e.preventDefault();
              if (custom.trim()) {
                ban(custom.trim());
                type("");
              }
            }}
          >
            <input
              placeholder="其他气味，如 檀香"
              maxLength={24}
              value={custom}
              onChange={(e) => type(e.target.value)}
            />
            <button className="outline">添加</button>
          </form>
          {Object.keys(bans).map((n) => (
            <div className="line spread" key={n}>
              <button onClick={() => ban(n, 0)}>{n} ×</button>
              <select
                aria-label={n + "排斥程度"}
                value={bans[n]}
                onChange={(e) => ban(n, +e.target.value)}
              >
                {["不太喜欢", "比较讨厌", "完全无法接受"].map((v, i) => (
                  <option value={i + 1} key={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </>
      );
      break;
    case "known":
      content = (
        <>
          <p>
            添加闻过的香水，告诉我们你的感受。初次用香可以直接跳过。未公布三调的香水会按整体气味比较。
          </p>
          <Finder
            db={db.filter((p) => !known.some((h) => h.id === p.id))}
            select={(p) =>
              update({
                known: [
                  ...known,
                  {
                    id: p.id,
                    owned: false,
                    rating: 5,
                    relation: 1,
                    aspect: "",
                  },
                ],
              })
            }
          />
          {known.map((h, i) => {
            const p = db.find((p) => p.id === h.id)!;
            function change(data: Partial<typeof h>) {
              update({
                known: known.map((x, j) => (j === i ? { ...h, ...data } : x)),
              });
            }
            return (
              <div className="line" key={h.id}>
                <div className="spread">
                  <b>
                    {p.brand} · {p.name_cn} {p.concentration}
                  </b>
                  <button
                    aria-label="移除"
                    onClick={() =>
                      update({ known: known.filter((x) => x !== h) })
                    }
                  >
                    <X />
                  </button>
                </div>
                <div className="pair">
                  <select
                    aria-label="喜爱程度"
                    value={h.rating}
                    onChange={(e) => change({ rating: +e.target.value })}
                  >
                    {split("非常讨厌 不喜欢 一般 比较喜欢 非常喜欢").map(
                      (v, i) => (
                        <option value={i + 1} key={v}>
                          {v}
                        </option>
                      ),
                    )}
                  </select>
                  {h.rating > 3 && (
                    <>
                      <select
                        aria-label="期望关系"
                        value={h.relation}
                        onChange={(e) => change({ relation: +e.target.value })}
                      >
                        {split(
                          "尽可能相似 同氛围有区别 保留喜欢的部分 探索不同气味",
                        ).map((v, i) => (
                          <option value={i} key={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                      <select
                        value={h.aspect}
                        aria-label="偏爱的部分"
                        onChange={(e) => change({ aspect: e.target.value })}
                      >
                        <option value="">喜欢整体氛围</option>
                        {split("前调 中调 尾调 清爽 温暖 扩散").map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </>
                  )}
                </div>
                <label>
                  <input
                    type="checkbox"
                    checked={h.owned}
                    onChange={() => change({ owned: !h.owned })}
                  />{" "}
                  已拥有，不再推荐这款
                </label>
              </div>
            );
          })}
          <details>
            <summary>排除品牌或单款香水</summary>
            {many("exclude", [...new Set(db.map((p) => p.brand))])}
            <Finder
              db={db}
              select={(p) => update({ exclude: toggle(a.exclude, p.id) })}
            />
            {a.exclude
              ?.map((id) => db.find((p) => p.id === id))
              .map(
                (p) =>
                  p && (
                    <button
                      key={p.id}
                      onClick={() =>
                        update({ exclude: toggle(a.exclude, p.id) })
                      }
                    >
                      {p.name_cn} {p.concentration} ×
                    </button>
                  ),
              )}
          </details>
        </>
      );
      break;
    case "context":
      content = (
        <>
          <p>可多选，优先考虑最常使用的场合。</p>
          {many("context", scenes)}
          {(a.context?.length || 0) > 1 && (
            <>
              <h3>主要场景</h3>
              <Options
                items={a.context!}
                selected={a.primary}
                onPick={(primary) => update({ primary })}
              />
            </>
          )}
        </>
      );
      break;
    case "season":
      content = (
        <>
          <h3>季节 · 可多选</h3>
          {many("season", seasons)}
          <h3>常处的环境</h3>
          {many("climate", climates)}
        </>
      );
      break;
    case "projection":
      content = (
        <>
          <p>扩散距离和香气浓淡可以分开选。滑动或点选文字。</p>
          <Scale
            label="扩散距离"
            value={a.projection}
            onPick={(projection) => update({ projection })}
            labels={distance}
          />
          <Scale
            label="气味浓淡"
            value={a.intensity}
            onPick={(intensity) => update({ intensity })}
            labels={strength}
          />
        </>
      );
      break;
    case "duration":
      content = (
        <>
          <p>
            留香会受到皮肤、气候和喷洒方式影响。资料不足的款式会标记为未知。
          </p>
          {one("duration", lasting)}
        </>
      );
      break;
    case "unique":
      content = (
        <Scale
          label="从随和到独特"
          labels={individual}
          value={a.unique}
          onPick={(unique) => update({ unique })}
        />
      );
      break;
    case "style":
      content = (
        <>
          {Object.entries(axes).map(([k, v]) => {
            const [l, r, title] = split(v);
            return (
              <Scale
                key={k}
                label={title}
                labels={[l, "偏" + l, "平衡", "偏" + r, r]}
                value={a.style?.[k]}
                onPick={(n) => {
                  const style = { ...a.style };
                  if (n) style[k] = n;
                  else delete style[k];
                  update({ style });
                }}
              />
            );
          })}
        </>
      );
      break;
    case "moods":
      content = (
        <>
          <p>凭直觉选 1 至 3 幅。已选 {tags.length} / 3</p>
          <div className="moodGrid">
            {moods.map(([name, id]) => (
              <button
                key={name}
                aria-pressed={tags.includes(name)}
                disabled={tags.length >= 3 && !tags.includes(name)}
                onClick={() => update({ moods: toggle(tags, name) })}
              >
                <img src={photo(id)} alt="" />
                {tags.includes(name) && <Check />}
                {name}
              </button>
            ))}
          </div>
        </>
      );
      break;
    case "persona":
      content = (
        <>
          <p>可多选，只作辅助参考。</p>
          {many("persona", personalities)}
        </>
      );
      break;
    case "extra":
      content = (
        <>
          <p>
            使用本地中文关键词规则提取。核对下方标签，点击可删除，修改文字会重新识别。
          </p>
          <textarea
            maxLength={500}
            value={a.extra || ""}
            placeholder="喜欢雨后的森林，不要烟熏和甜味，预算 800 元以内…"
            onChange={(e) =>
              update({ extra: e.target.value, tokens: parse(e.target.value) })
            }
          />
          <div className="chips">
            {a.tokens?.map((t, i) => (
              <button
                key={i}
                onClick={() =>
                  update({ tokens: a.tokens?.filter((x) => x !== t) })
                }
              >
                {t.kind} · {t.value}
                {["喜欢", "避开"].includes(t.kind)
                  ? " · " + ["", "轻", "中", "强"][t.level]
                  : ""}{" "}
                ×
              </button>
            ))}
          </div>
          {a.extra && !a.tokens?.length && (
            <p>没有可用标签，原文不会参与打分。</p>
          )}
        </>
      );
      break;
    case "conflict":
      content = (
        <>
          <p>可以移除其中一项，或保留两者，以明确排斥为先。</p>
          {clashes.map(([like, avoid]) => (
            <div className="line" key={like + avoid}>
              <h3>
                喜欢 {like}，同时避开 {avoid}
              </h3>
              <div className="pair">
                <button
                  className="outline"
                  onClick={() =>
                    update({
                      likes: a.likes?.filter((x) => x !== like),
                      stars: a.stars?.filter((x) => x !== like),
                      refine: a.refine?.filter((x) => x !== like),
                      tokens: a.tokens?.filter(
                        (t) => t.kind !== "喜欢" || t.value !== like,
                      ),
                    })
                  }
                >
                  移除喜欢项
                </button>
                <button
                  className="outline"
                  onClick={() =>
                    update({
                      avoid: Object.fromEntries(
                        Object.entries(bans).filter(([k]) => k !== avoid),
                      ),
                      tokens: a.tokens?.filter(
                        (t) => t.kind !== "避开" || t.value !== avoid,
                      ),
                    })
                  }
                >
                  移除排斥项
                </button>
              </div>
            </div>
          ))}
        </>
      );
      break;
  }
  return (
    <main className="quiz wrap">
      <div className="spread">
        <button onClick={back}>
          <ArrowLeft size={17} /> {index ? "上一步" : "选择模式"}
        </button>
        <span>
          {a.deep ? "深度" : "快速"}测试　
          {review ? "确认" : index + 1 + " / " + order.length}
        </span>
      </div>
      <progress value={review ? order.length : index + 1} max={order.length} />
      <section key={step} className="enter">
        <h1>{titles[step]}</h1>
        {content}
      </section>
      <div className="actions">
        {!review && <button onClick={() => advance(true)}>跳过此题</button>}
        <button
          className="primary"
          disabled={!!invalid}
          onClick={() => advance()}
        >
          {index === order.length - 1 || review
            ? !review && clashes.length
              ? "确认偏好"
              : "查看推荐"
            : "下一步"}{" "}
          <ArrowRight size={18} />
        </button>
      </div>
    </main>
  );
}
