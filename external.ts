import type { Perfume } from "./model";
export function reviewLink(p: Perfume) {
  const term =
    "site:www.fragrantica.com/perfume/ " +
    p.brand +
    " " +
    p.name_en +
    " " +
    p.concentration;
  return p.fragrantica_url
    ? { href: p.fragrantica_url, label: "在 Fragrantica 查看原页" }
    : {
        href: "https://www.bing.com/search?q=" + encodeURIComponent(term),
        label: "搜索 Fragrantica 评价（必应）",
      };
}
