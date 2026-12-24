import { useState, useEffect, useMemo, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  Heart,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  History,
  Menu,
  X,
  ArrowUpRight,
  Search,
  Columns2,
  Clock3,
  SlidersHorizontal,
  Bookmark,
  Trash2,
} from "lucide-react";
import data from "../data/perfumes.json";
import { rank, type Match, feedbackLabels, limits } from "./rank";
import { reviewLink } from "./external";
import { Quiz, Options } from "./Quiz";
import {
  asset,
  toggle as toggleList,
  distance,
  english,
  families,
  photo,
  search,
  strength,
  lasting,
  individual,
  familyOf,
  type Answer,
  type Perfume,
  type Variant,
} from "./model";
import "./style.css";

const db: Perfume[] = data;
const find = (id: string) => db.find((p) => p.id === id)!;
const join = (items?: string[]) => (items?.length ? items.join("、") : "—");
type Report = { date: string; a: Answer };
const money = (v?: Variant) =>
  v
    ? (v.usd ? "约 " : "") +
      "¥" +
      v.cny +
      " / " +
      (v.unit.includes("oz") ? "约 " : "") +
      v.ml +
      " ml" +
      (v.ml <= 15 ? " · 旅行装规格" : "")
    : "暂无核实价格";
const regular = (p: Perfume) =>
  p.price_variants.find((v) => v.ml > 15) || p.price_variants[0];
const str = (s: string) => s.toLocaleUpperCase();
const navigate = (path: string) => {
  if (location.hash === "#" + path) window.scrollTo(0, 0);
  else location.hash = path;
};
let noSave = false;
function useLocal<T>(name: string, fallback: T): [T, (v: T) => void] {
  const key = "scentmatch.v1." + name;
  const [value, set] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
    } catch {
      noSave = true;
      return fallback;
    }
  });
  return [
    value,
    (v: T) => {
      try {
        localStorage.setItem(key, JSON.stringify(v));
      } catch {
        noSave = true;
      }
      set(v);
    },
  ];
}
function Logo() {
  return (
    <a className="logo" href="#home">
      <img src={asset("./mark.svg")} alt="" />
      <span>寻香</span> ScentMatch
    </a>
  );
}
function Header({ page, count }: { page: string; count: number }) {
  const [open, set] = useState(false);
  const nav = [
    ["home", "首页"],
    ["start", "寻香测试"],
    ["library", "香水库"],
    ["about", "关于寻香"],
  ];
  return (
    <header
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) set(false);
      }}
    >
      <div className="wrap bar">
        <Logo />
        <nav className={open ? "open" : ""}>
          {nav.map(([href, name]) => (
            <a
              key={href}
              href={"#" + href}
              aria-current={
                page === href ||
                (href === "start" && ["quiz", "results"].includes(page))
                  ? "page"
                  : undefined
              }
            >
              {name}
            </a>
          ))}
        </nav>
        <div className="tools">
          <a href="#saved" aria-label="我的收藏">
            <Heart size={21} fill={count ? "currentColor" : "none"} />
            <span>我的收藏{count ? " " + count : ""}</span>
          </a>
          <a href="#history" title="测试记录" aria-label="测试记录">
            <History size={21} />
          </a>
          <button
            className="mobile"
            aria-expanded={open}
            aria-label="导航菜单"
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
function Home() {
  const [start, set] = useState(0);
  const list = Array.from(
    { length: 6 },
    (_, i) => (i + start) % families.length,
  );
  return (
    <main className="enter">
      <section className="hero">
        <div className="wrap">
          <div className="kicker">Discover Your Signature Scent</div>
          <h1>
            找到属于你的气味<span>。</span>
          </h1>
          <p>
            从你喜欢的每一种味道开始，
            <br />
            探索与你产生共鸣的香水。
          </p>
          <div className="heroLinks">
            <a className="primary" href="#start">
              开始寻香 <ArrowRight size={20} />
            </a>
            <a className="outline" href="#library">
              探索香水库
            </a>
          </div>
        </div>
      </section>
      <section className="wrap families">
        <div className="spread">
          <div className="sectionHeading">
            <h2>探索香调</h2>
            <em>Fragrance Families</em>
          </div>
          <div className="arrows">
            <button
              aria-label="上一组香调"
              onClick={() =>
                set((start + families.length - 1) % families.length)
              }
            >
              <ChevronLeft />
            </button>
            <button
              aria-label="下一组香调"
              onClick={() => set((start + 1) % families.length)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
        <div className="tiles">
          {list.map((i) => (
            <a key={i} href={"#library/" + i}>
              <img src={photo(i)} alt="" />
              <span>
                {families[i]}
                <em>{english[i]}</em>
              </span>
            </a>
          ))}
        </div>
      </section>
      <section className="story wrap">
        <img alt="雨后森林" src={photo(11)} loading="lazy" />
        <div>
          <div className="kicker">The Scent Method</div>
          <h2>
            从熟悉的气味，
            <br />
            认识自己的偏好。
          </h2>
          <p>
            一颗剥开的柠檬，一场雨后的森林。你可以从生活里的画面开始，也可以告诉我们你喜欢过的香水。
          </p>
          <a className="link" href="#about">
            了解匹配原理 <ArrowUpRight size={17} />
          </a>
        </div>
      </section>
    </main>
  );
}
function Title({
  en,
  title,
  children,
}: {
  en: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="title">
      <div className="kicker">{en}</div>
      <h1>{title}</h1>
      {children}
    </div>
  );
}
function Start({ begin }: { begin: (a: Answer) => void }) {
  return (
    <main className="wrap narrow enter">
      <Title en="Scent Finder" title="选择你的寻香方式">
        <p>可随时跳过问题，回答只存在本机。</p>
      </Title>
      <div className="modes">
        {[false, true].map((deep, i) => (
          <button key={i} onClick={() => begin({ deep })}>
            <img src={photo(deep ? 11 : 12)} alt="" />
            <span>
              <small>
                <Clock3 size={15} />
                {deep ? "约 5 分钟 · 13–15 步" : "约 2 分钟 · 7 步"}
              </small>
              <strong>
                {deep ? "深度测试" : "快速测试"} <ArrowRight />
              </strong>
              {deep
                ? "细分气味、气候和风格，补充文字偏好。"
                : "从日常气味与场景出发，快速找到试香方向。"}
            </span>
          </button>
        ))}
      </div>
    </main>
  );
}
function Art({ p }: { p: Perfume }) {
  return (
    <div
      className="art"
      role="img"
      aria-label={p.fragrance_family + "意象示意图"}
    >
      <img src={asset(p.image_url)} alt="" />
      <div className="sample">
        <span>{p.brand}</span>
        <b>{p.name_en}</b>
        <small>{p.concentration}</small>
      </div>
    </div>
  );
}
function PerfumeName({ p }: { p: Perfume }) {
  return (
    <>
      <small className="brand">{str(p.brand)}</small>
      <h3>
        {p.name_cn} <small>{p.concentration}</small>
      </h3>
      <em>{p.name_en}</em>
    </>
  );
}
function Scores({ m }: { m: Match }) {
  return (
    <div className="scores">
      <span>
        匹配分 <b>{m.score ?? "—"}</b>
      </span>
      <span>置信度 {m.score === null ? "—" : m.confidence + "%"}</span>
    </div>
  );
}
function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="row">
      <span>{name}</span>
      <div>{children}</div>
    </div>
  );
}
function Facts({ p }: { p: Perfume }) {
  return (
    <>
      <Row name="浓度版本">{p.concentration}</Row>
      <Row name="上市年份">{p.release_year ?? "—"}</Row>
      <Row name="品牌香气线索">{join(p.notes)}</Row>
      {["前调", "中调", "后调"].map((s, i) => (
        <Row key={s} name={s}>
          {join([p.top_notes, p.middle_notes, p.base_notes][i])}
        </Row>
      ))}
      <Row name="参考留香">
        {p.longevity === null ? "—" : lasting[p.longevity] + "（品牌说明）"}
      </Row>
      <Row name="香调">{join(p.main_accords)}</Row>
      <Row name="气味浓淡">{strength[p.intensity - 1]}</Row>
      <Row name="扩散">{distance[p.sillage - 1]}</Row>
      <Row name="适用季节">{join(p.suitable_seasons)}</Row>
      <Row name="适用场景">{join(p.suitable_occasions)}</Row>
    </>
  );
}
function Review({ p }: { p: Perfume }) {
  const link = reviewLink(p);
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className="link"
      href={link.href}
    >
      {link.label}
      <ArrowUpRight size={16} />
    </a>
  );
}
function App() {
  const [hash, route] = useState(location.hash.slice(1)),
    [saved, save] = useLocal<string[]>("saved", []),
    [compare, compareSet] = useLocal<string[]>("compare", []),
    [reports, record] = useLocal<Report[]>("reports", []),
    [a, set] = useLocal<Answer>("answers", {}),
    [pending, edit] = useState<Answer>({}),
    [feedback, give] = useState<Answer["feedback"]>({}),
    [changed, flag] = useState(false);
  const [query, write] = useState(""),
    [brand, filter] = useState("");
  const [page = "home", id] = hash.split("/"),
    real = page || "home";
  useEffect(() => {
    function change() {
      const next = location.hash.slice(1);
      if (
        !next.startsWith("perfume/") &&
        !next.startsWith("library") &&
        !next.startsWith("saved")
      ) {
        write("");
        filter("");
      }
      route(next);
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.querySelector("main")?.setAttribute("tabindex", "-1");
    document.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
  }, [hash]);
  const result = useMemo(() => rank(db, a), [a]);
  const { top, profile, unknown, filtered } = result;
  const [min, max] = limits(a);
  function begin(v: Answer) {
    edit(v);
    navigate("quiz");
  }
  function finish(v: Answer, store = true) {
    set(v);
    give({});
    flag(false);
    if (store)
      record(
        [
          { date: new Date().toLocaleString("zh-CN", { hour12: false }), a: v },
          ...reports,
        ].slice(0, 20),
      );
    navigate("results");
  }
  const favorite = (p: Perfume, full = false) => (
    <button
      aria-label={(saved.includes(p.id) ? "取消收藏" : "加入收藏") + p.name_cn}
      aria-pressed={saved.includes(p.id)}
      className={full ? "outline" : "heart"}
      onClick={() => save(toggleList(saved, p.id))}
    >
      <Heart size={19} fill={saved.includes(p.id) ? "currentColor" : "none"} />
      {full && (saved.includes(p.id) ? "已收藏" : "收藏")}
    </button>
  );
  const addCompare = (p: Perfume) => (
    <button
      className="link"
      aria-pressed={compare.includes(p.id)}
      disabled={compare.length >= 4 && !compare.includes(p.id)}
      onClick={() => compareSet(toggleList(compare, p.id))}
    >
      <Columns2 size={16} />
      {compare.includes(p.id)
        ? "移出对比"
        : compare.length >= 4
          ? "对比已满"
          : "加入对比"}
    </button>
  );
  function card(p: Perfume) {
    return (
      <article key={p.id} className="card">
        {favorite(p)}
        <a href={"#perfume/" + p.id}>
          <Art p={p} />
          <PerfumeName p={p} />
          <p>
            {p.fragrance_family}　·　{money(regular(p))}
          </p>
        </a>
        {addCompare(p)}
      </article>
    );
  }
  function reason(m: Match) {
    return (
      <div className="why">
        <p>{m.reasons.join("，")}。</p>
        {m.comparison && <p>{m.comparison}</p>}
        <small>
          试香留意　{m.warnings.join("，")}
          {m.missing.length ? "。缺少" + join(m.missing) + "资料" : ""}。
        </small>
      </div>
    );
  }
  function pick(p: Perfume, s: string) {
    let values = toggleList(feedback?.[p.id] ?? a.feedback?.[p.id] ?? [], s);
    for (const group of [
      feedbackLabels.slice(0, 3),
      ["太浓", "太淡"],
      ["太普通", "太独特"],
    ])
      if (group.includes(s))
        values = values.filter((v) => v === s || !group.includes(v));
    give({ ...feedback, [p.id]: values });
    flag(true);
  }
  function list() {
    const isSaved = page === "saved",
      family = id === undefined ? "" : families[+id] || "";
    const pool = isSaved ? saved.map(find).filter(Boolean) : db;
    const shown = search(pool, query).filter(
      (p) =>
        (!family || p.main_accords.includes(family)) &&
        (!brand || brand === p.brand),
    );
    return (
      <main className="wrap content enter">
        <Title
          en={isSaved ? "Favorites" : "Scent Library"}
          title={isSaved ? "我的收藏" : "探索香水库"}
        >
          <p>
            {isSaved
              ? "收藏仅保存在当前浏览器。"
              : db.length +
                " 个真实香水版本，按品牌、香调或气味寻找。图片为香调示意。"}
          </p>
        </Title>
        {pool.length > 0 && (
          <>
            <div className="filters">
              <label className="search">
                <Search size={19} />
                <input
                  type="search"
                  placeholder="搜索香水、品牌或气味"
                  value={query}
                  onChange={(e) => write(e.target.value)}
                />
              </label>
              <select
                aria-label="按品牌筛选"
                value={brand}
                onChange={(e) => filter(e.target.value)}
              >
                <option value="">全部品牌</option>
                {[...new Set(db.map((p) => p.brand))].map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </div>
            <Options
              items={["全部香调", ...families]}
              selected={family || "全部香调"}
              onPick={(f) =>
                navigate(
                  page +
                    (families.includes(f) ? "/" + families.indexOf(f) : ""),
                )
              }
            />
            <div className="spread line">
              <span>共 {shown.length} 款</span>
              <button
                className="link"
                onClick={() => {
                  write("");
                  filter("");
                  navigate(page);
                }}
              >
                重置筛选
              </button>
            </div>
          </>
        )}
        <div className="catalog">{shown.map(card)}</div>
        {!shown.length && (
          <p>
            {pool.length
              ? "未找到符合条件的香水，请尝试其他筛选。"
              : "还没有收藏。点击香水旁的心形图标，存下想试的气味。"}{" "}
            <a className="link" href="#library">
              浏览香水库 <ArrowRight size={16} />
            </a>
          </p>
        )}
      </main>
    );
  }
  function details(p: Perfume) {
    const m = reports.length ? top.find((x) => x.p.id === p.id) : undefined;
    return (
      <main className="wrap narrow content enter">
        <button
          className="link"
          onClick={() =>
            window.history.state?.inApp
              ? window.history.back()
              : navigate("library")
          }
        >
          <ArrowLeft size={17} /> 返回
        </button>
        <div className="detail">
          <div>
            <Art p={p} />
            <p>香调意象示意图，非商品实拍。</p>
            <div className="pair">
              {favorite(p, true)}
              {addCompare(p)}
            </div>
          </div>
          <section>
            <PerfumeName p={p} />
            {m && (
              <>
                <Scores m={m} />
                {reason(m)}
              </>
            )}
            <h3>容量与参考价</h3>
            {m?.variant && <p>本次匹配规格　{money(m.variant)}</p>}
            {p.price_variants.map((v) => (
              <Row key={v.ml} name={v.unit}>
                {v.usd ? "$" + v.usd + " ≈ " : ""}¥{v.cny}
                {v.ml <= 15 ? " · 旅行装规格" : ""}
              </Row>
            ))}
            <p>
              核对于 {p.last_updated}。
              {p.price_variants[0]?.usd
                ? "美国官网标价，按 2026-12-23 欧洲央行汇率折算，未计税费与运费。"
                : "中国官网标价。"}
              非实时报价。
            </p>
            <a
              className="link"
              target="_blank"
              rel="noopener noreferrer"
              href={p.data_source}
            >
              查看品牌官网 <ArrowUpRight size={17} />
            </a>
            <h3>气味档案</h3>
            <Facts p={p} />
            <p>
              「—」表示尚未核实。香调、浓淡、扩散和适用建议为本站主观标注。实际表现受皮肤、天气和用量影响。
            </p>
            <Review p={p} />
            <p>请在原站核对浓度和社区评分。本站匹配分独立计算。</p>
          </section>
        </div>
      </main>
    );
  }
  function results() {
    const blank = !top.some((m) => m.score !== null);
    const field = (k: string, low: string, high: string) => {
      const n = a.style?.[k];
      return !n ? "未指定" : n === 3 ? "适中" : n < 3 ? low : high;
    };
    return (
      <main className="wrap narrow content enter">
        <Title en="Your Scent Profile" title="你的嗅觉偏好">
          <p>
            匹配分表示相对契合度，置信度反映回答与资料的完整程度。两者都不代表喜欢的概率。
          </p>
        </Title>
        <section className="profile">
          <Row name="核心香调">
            {join([...new Set(profile.likes.map(familyOf).filter(Boolean))])}
          </Row>
          <Row name="喜欢的气味">{join(profile.likes)}</Row>
          <Row name="避开">{join(Object.keys(profile.avoid))}</Row>
          <Row name="使用场景">{join(profile.context)}</Row>
          <Row name="冷暖与甜度">
            {field("warmth", "偏冷", "偏暖")} /{" "}
            {field("sweetness", "低甜", "偏甜")}
          </Row>
          <Row name="浓淡与扩散">
            {strength[profile.intensity - 1] || "未指定"} /{" "}
            {distance[(a.projection || 0) - 1] || "未指定"}
          </Row>
          <Row name="辨识度">{individual[(a.unique || 0) - 1] || "未指定"}</Row>
          <Row name="预算">
            {min || max < Infinity
              ? "¥" + min + " – " + (isFinite(max) ? "¥" + max : "不限")
              : "不限"}{" "}
            {a.size}
          </Row>
          {!!profile.images.length && (
            <Row name="意象">{join(profile.images)}</Row>
          )}
          {!!a.known?.length && (
            <Row name="历史参考">
              {join(a.known.map((x) => find(x.id)?.name_cn || x.id))}
            </Row>
          )}
        </section>
        {!!unknown.length && (
          <p>暂无「{join(unknown)}」的可靠标签，无法据此排除，请试香确认。</p>
        )}
        {a.duration && a.duration !== lasting[6] && (
          <p>目前仅少量产品有可靠的留香区间，缺少资料的款式会降低置信度。</p>
        )}
        {!!result.issues && (
          <p>你保留了相互重叠的偏好，已优先考虑明确排斥项。</p>
        )}
        <div className="pair">
          <button className="link" onClick={() => begin(a)}>
            <SlidersHorizontal size={16} /> 修改答案
          </button>
          <a href="#start" className="link">
            重新测试
          </a>
          {a.feedback && (
            <button
              className="link"
              onClick={() => finish({ ...a, feedback: undefined })}
            >
              撤回反馈
            </button>
          )}
        </div>
        <div className="topTitle">
          <h2>
            {top.length
              ? blank
                ? "试香灵感"
                : "为你推荐 · " + top.length + " 款"
              : "暂时没有符合条件的香水"}
          </h2>
          <p>
            {blank && top.length
              ? "有效偏好不足，以下是探索示例，不计算个人匹配分。"
              : "建议先试香或购买小样，感受香气在皮肤上的变化。"}
          </p>
        </div>
        {top.length < 5 && (
          <section className="notice">
            符合条件的款式不足 5 款。
            {filtered.size > 0 ? "可以放宽容量限制。" : ""}
            {filtered.budget > 0
              ? "可调整预算上下限，价格未知的规格已排除。"
              : ""}
            {filtered.avoid + filtered.excluded > 0
              ? "请检查排除项、已拥有记录和反馈。"
              : ""}
            {filtered.weak > 0 ? "部分匹配较弱，可增加其他喜欢的气味。" : ""}
            <button className="link" onClick={() => begin(a)}>
              调整偏好 <ArrowRight size={15} />
            </button>
          </section>
        )}
        {top.map((m, i) => {
          const p = m.p;
          return (
            <article key={p.id} className="match">
              <div className="matchbody">
                <a className="visual" href={"#perfume/" + p.id}>
                  <Art p={p} />
                  <span>0{i + 1}</span>
                </a>
                <section>
                  <div className="spread">
                    <Scores m={m} />
                    {favorite(p)}
                  </div>
                  <PerfumeName p={p} />
                  <p>
                    {join(p.main_accords)}　·　{money(m.variant)}
                  </p>
                  {reason(m)}
                  <div className="pair">
                    <a className="link" href={"#perfume/" + p.id}>
                      查看详情 <ArrowUpRight size={16} />
                    </a>
                    {addCompare(p)}
                  </div>
                </section>
              </div>
              <details>
                <summary>
                  香调、表现与评价 <ChevronRight size={16} />
                </summary>
                <Facts p={p} />
                <Review p={p} />
              </details>
              <details>
                <summary>
                  反馈感受{" "}
                  {joinFeedback(feedback?.[p.id] ?? a.feedback?.[p.id])}
                  <ChevronRight size={16} />
                </summary>
                <Options
                  items={feedbackLabels}
                  selected={feedback?.[p.id] ?? a.feedback?.[p.id]}
                  onPick={(s) => pick(p, s)}
                />
              </details>
            </article>
          );
        })}
        {top.length > 0 && (
          <div className={"rerank " + (changed ? "ready" : "")}>
            <button
              className="primary"
              disabled={!changed}
              onClick={() =>
                finish({ ...a, feedback: { ...a.feedback, ...feedback } })
              }
            >
              根据反馈重新推荐 <ArrowRight size={18} />
            </button>
            {!changed && <small>展开「反馈感受」即可调整结果</small>}
          </div>
        )}
      </main>
    );
  }
  function screen() {
    if (real === "home") return <Home />;
    if (page === "start") return <Start begin={begin} />;
    if (page === "quiz")
      return (
        <Quiz
          db={db}
          initial={pending}
          exit={() => navigate("start")}
          finish={finish}
        />
      );
    if (page === "library" || page === "saved") return list();
    if (page === "perfume" && find(id)) return details(find(id));
    if (page === "results" && reports.length) return results();
    if (page === "compare")
      return (
        <main className="wrap content">
          <Title en="Compare" title="香水对比">
            <p>最多对比四款。气味和场景为本站判断，空白资料用「—」表示。</p>
          </Title>
          <a className="link" href="#library">
            继续挑选 <ArrowRight size={15} />
          </a>
          <div className="comparison">
            {compare
              .map(find)
              .filter(Boolean)
              .map((p) => (
                <section key={p.id}>
                  <a href={"#perfume/" + p.id}>
                    <Art p={p} />
                    <PerfumeName p={p} />
                  </a>
                  {addCompare(p)}
                  <Row name="参考价">{money(regular(p))}</Row>
                  <Facts p={p} />
                </section>
              ))}
          </div>
        </main>
      );
    if (page === "history")
      return (
        <main className="wrap narrow content">
          <Title en="History" title="测试记录">
            <p>仅在当前浏览器保留最近 20 次测试。</p>
          </Title>
          {reports.map((r, i) => (
            <div className="spread line" key={i}>
              <button onClick={() => finish(r.a, false)}>
                {r.a.deep ? "深度" : "快速"}测试　{r.date}{" "}
                <ArrowUpRight size={16} />
              </button>
              <button
                aria-label="删除这次记录"
                onClick={() => {
                  const next = reports.filter((x) => x !== r);
                  record(next);
                  if (a === r.a || JSON.stringify(a) === JSON.stringify(r.a)) {
                    set(next[0]?.a || {});
                    edit({});
                    give({});
                    flag(false);
                  }
                }}
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}
          {!reports.length && (
            <p>
              还没有记录。
              <a className="link" href="#start">
                开始寻香
              </a>
            </p>
          )}
        </main>
      );
    if (page === "about")
      return (
        <main className="wrap narrow content about">
          <Title en="About ScentMatch" title="关于寻香" />
          <h2>从你的喜恶出发</h2>
          <p>
            香水的选择可以从雨后泥土、干净的床单或一杯茶开始。寻香把你的回答和品牌公开的气味线索放在一起比较，无需提供性别或年龄。
          </p>
          <h2>怎样选出五款香水？</h2>
          <p>
            先检查预算、容量、排除项与已拥有的香水，再比较香调、历史喜好、使用场景和气味风格。跳过的维度不计分。最终排序会适当减少相似气味，让你有机会试试新方向。
          </p>
          <h2>哪些信息可以核对？</h2>
          <p>
            香水库收录 {db.length}{" "}
            个版本，分别链接到品牌官网。中文检索名包含译名，图片是气味示意。香调、场景、浓淡和扩散是主观判断。2026-12-24
            核对的美国标价使用前一日欧洲央行汇率折算，不代表国内售价。社区评论请通过详情页搜索原站。
          </p>
          <h2>留给自己的记录</h2>
          <p>
            问卷、反馈、收藏与对比保留在本机浏览器中。文字补充由本地关键词规则识别。偏好筛选不能用于判断过敏风险，请先试香。
          </p>
          <a className="primary" href="#start">
            开始寻香 <ArrowRight size={18} />
          </a>
        </main>
      );
    return <Start begin={begin} />;
  }
  return (
    <>
      <Header page={real} count={saved.length} />
      {noSave && <aside>浏览器存储不可用，本次记录只能临时保存。</aside>}
      {screen()}
      {compare.length > 0 &&
        !["compare", "quiz", "start", "home"].includes(real) && (
          <a className="dock" href="#compare">
            <Columns2 size={18} /> 对比 ({compare.length}){" "}
            <ArrowRight size={16} />
          </a>
        )}
      <footer>
        <div className="wrap spread">
          <Logo />
          <a href="#history">
            <Bookmark size={15} /> 测试记录
          </a>
          <span>© 2026 ScentMatch</span>
        </div>
      </footer>
    </>
  );
}
const joinFeedback = (v?: string[]) => (v?.length ? " · " + v.join("、") : "");

window.addEventListener("hashchange", () => {
  try {
    history.replaceState({ inApp: true }, "");
  } catch {
    /* Some local files have opaque origins. */
  }
});
createRoot(document.getElementById("root")!).render(<App />);
