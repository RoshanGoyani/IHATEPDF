from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any

_DATA_PATH = Path(__file__).parent / "tools_data.json"


@lru_cache
def load_all_tools() -> list[dict[str, Any]]:
    return json.loads(_DATA_PATH.read_text(encoding="utf-8"))


def list_tools(
    *,
    q: str = "",
    category: str = "",
    availability: str = "",
    file_format: str = "",
) -> list[dict[str, Any]]:
    tools = load_all_tools()
    q_norm = q.strip().lower()
    cat_norm = category.strip().lower()
    avail_norm = availability.strip().lower()
    fmt_norm = file_format.strip().lower().lstrip(".")

    out: list[dict[str, Any]] = []
    for t in tools:
        if cat_norm and cat_norm != "all" and t["category"].lower() != cat_norm:
            continue
        if avail_norm and avail_norm != "all" and t["availability"].lower() != avail_norm:
            continue
        if fmt_norm and not any(f.lstrip(".").lower() == fmt_norm for f in t["input_formats"]):
            continue
        if q_norm:
            hay = f"{t['name']} {t['description']} {t['category']} {t['slug']} {' '.join(t['input_formats'])}".lower()
            if q_norm not in hay:
                continue
        out.append(t)
    return out


def list_categories() -> list[dict[str, Any]]:
    counts: dict[str, dict[str, int]] = {}
    for t in load_all_tools():
        c = counts.setdefault(t["category"], {"total": 0, "available": 0, "planned": 0})
        c["total"] += 1
        if t["availability"] == "available":
            c["available"] += 1
        else:
            c["planned"] += 1
    return [{"name": name, **stats} for name, stats in sorted(counts.items())]


def get_tool_by_slug(slug: str) -> dict[str, Any] | None:
    target = slug.strip().lower()
    for t in load_all_tools():
        if t["slug"] == target:
            return t
    return None
