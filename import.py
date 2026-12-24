"""Validate a complete JSON catalog or merge a batch into a *new* file."""

import argparse
import json
import math
import re
import sys
import unicodedata
from collections import Counter
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
TEXT = "id brand name_en name_cn concentration fragrance_family image_url data_source source_license last_updated".split()
LISTS = "aliases main_accords notes top_notes middle_notes base_notes suitable_seasons suitable_occasions climate".split()
AXES = "sweetness freshness warmth woodiness smokiness powderiness cleanliness greenness aquatic spiciness humidity intensity sillage uniqueness".split()
OPTIONAL = "release_year gender_style longevity mass_appeal fragrantica_url fragrantica_rating fragrantica_votes".split()
FIELDS = TEXT + LISTS + AXES + OPTIONAL + ["price_variants", "data_confidence"]


def norm(s):
    return "".join(
        x for x in unicodedata.normalize("NFKD", s.casefold()) if x.isalnum()
    )


def number(x):
    return type(x) in (int, float) and math.isfinite(x)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check(p):
    require(isinstance(p, dict), "数据行必须是对象")
    for k in FIELDS:
        require(k in p, f"缺少字段 {k}")
    for k in TEXT:
        require(isinstance(p[k], str) and p[k].strip(), f"空值或格式错误 {k}")
    for k in LISTS:
        require(
            isinstance(p[k], list)
            and all(isinstance(v, str) and v.strip() for v in p[k]),
            k,
        )
    for k in AXES:
        require(type(p[k]) is int and 1 <= p[k] <= 5, f"{k} 应为 1–5")
    require(re.fullmatch("[a-z0-9-]+", p["id"]), "id 必须使用小写字母、数字或连字符")
    require(
        p["notes"]
        and p["main_accords"]
        and p["main_accords"][0] == p["fragrance_family"],
        "请检查主调及气味线索",
    )
    require(
        number(p["data_confidence"]) and 0 <= p["data_confidence"] <= 1, "来源置信度"
    )
    require(
        p["release_year"] is None
        or type(p["release_year"]) is int
        and 1700 <= p["release_year"] <= date.today().year,
        "上市年份",
    )
    require(
        p["longevity"] is None
        or type(p["longevity"]) is int
        and 0 <= p["longevity"] < 6,
        "留香区间",
    )
    require(
        p["mass_appeal"] is None
        or number(p["mass_appeal"])
        and 1 <= p["mass_appeal"] <= 5,
        "大众接受度",
    )
    require(p["gender_style"] is None or isinstance(p["gender_style"], str), "气味表达")
    require(
        p["fragrantica_rating"] is None and p["fragrantica_votes"] is None,
        "当前未启用获授权的外部评分源",
    )
    require(
        p["fragrantica_url"] is None
        or p["fragrantica_url"].startswith("https://www.fragrantica.com/perfume/"),
        "外部链接",
    )
    source = urlparse(p["data_source"])
    require(source.scheme == "https" and source.hostname, "缺少可追溯的 HTTPS 来源")
    date.fromisoformat(p["last_updated"])
    require(
        re.fullmatch(r"\./[a-zA-Z0-9_-]+\.webp", p["image_url"])
        and (ROOT / "public" / p["image_url"]).is_file(),
        "本地香调图不存在",
    )
    require(isinstance(p["price_variants"], list), "规格应为数组")
    seen = set()
    for v in p["price_variants"]:
        require(
            isinstance(v, dict) and set(v) == {"ml", "cny", "usd", "unit"},
            "规格字段错误",
        )
        require(
            isinstance(v["unit"], str)
            and v["unit"]
            and number(v["ml"])
            and 0 < v["ml"] <= 5000
            and v["ml"] not in seen,
            "容量异常或重复",
        )
        seen.add(v["ml"])
        require(number(v["cny"]) and 0 < v["cny"] <= 1000000, "人民币价格异常")
        if v["usd"] is not None:
            require(
                number(v["usd"])
                and v["usd"] > 0
                and round(v["usd"] * 7.1575 / 1.0678) == v["cny"],
                "美元价格或本期汇率换算异常",
            )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "catalog", nargs="?", type=Path, default=ROOT / "data/perfumes.json"
    )
    parser.add_argument("--add", type=Path)
    parser.add_argument("--output", type=Path, help="禁止覆盖现有文件")
    args = parser.parse_args()
    kept, ids, names = [], set(), set()
    duplicates = errors = 0
    missing = Counter()
    for path in [args.catalog] + ([args.add] if args.add else []):
        rows = json.loads(path.read_text(encoding="utf8"))
        require(isinstance(rows, list) and rows, "应提供非空 JSON 数组")
        for i, p in enumerate(rows, 1):
            try:
                check(p)
                key = tuple(norm(p[k]) for k in ("brand", "name_en", "concentration"))
                if p["id"] in ids or key in names:
                    duplicates += 1
                    print(f'{path} 第 {i} 条重复，保留首条，跳过 {p["id"]}')
                    continue
                ids.add(p["id"])
                names.add(key)
                kept.append(p)
                missing.update(k for k in FIELDS if p[k] is None or p[k] == [])
            except (ValueError, TypeError, AttributeError) as e:
                errors += 1
                print(f"{path} 第 {i} 条无效，{e}", file=sys.stderr)
    print(
        f'有效 {len(kept)} 款，规格 {sum(len(p["price_variants"]) for p in kept)} 条，重复 {duplicates}，异常 {errors}'
    )
    print("缺失统计", dict(missing))
    if errors or (duplicates and not args.output):
        sys.exit(1)
    if args.output:
        with args.output.open("x", encoding="utf8") as out:
            json.dump(kept, out, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
