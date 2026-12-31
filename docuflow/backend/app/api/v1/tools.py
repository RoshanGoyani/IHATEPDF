from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from app.services.tool_registry import get_tool_by_slug, list_categories, list_tools, load_all_tools

router = APIRouter(prefix="/tools", tags=["tools"])


@router.get("")
def api_list_tools(
    q: str = Query("", description="Search by name, description, or format"),
    category: str = Query("", description="Filter by category name"),
    availability: str = Query("", description="available | planned"),
    file_format: str = Query("", alias="format", description="Filter by input extension, e.g. pdf"),
) -> dict:
    items = list_tools(q=q, category=category, availability=availability, file_format=file_format)
    all_tools = load_all_tools()
    return {
        "data": items,
        "meta": {
            "count": len(items),
            "total": len(all_tools),
            "available": sum(1 for t in all_tools if t["availability"] == "available"),
            "planned": sum(1 for t in all_tools if t["availability"] == "planned"),
        },
    }


@router.get("/categories")
def api_list_categories() -> dict:
    cats = list_categories()
    return {"data": cats, "meta": {"count": len(cats)}}


@router.get("/{slug}")
def api_get_tool(slug: str) -> dict:
    tool = get_tool_by_slug(slug)
    if not tool:
        raise HTTPException(status_code=404, detail=f"Tool '{slug}' not found.")
    return {"data": tool}
