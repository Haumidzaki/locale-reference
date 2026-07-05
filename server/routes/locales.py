from fastapi import APIRouter, HTTPException, Query

from server.data import filter_locales, get_locale_by_code
from server.schemas import Locale

router = APIRouter()


@router.get("/locales", response_model=list[Locale])
def get_locales(
    search: str | None = Query(None),
    region: str | None = Query(None),
) -> list[dict]:
    return filter_locales(search=search, region=region)


@router.get("/locales/{code}", response_model=Locale)
def get_locale_by_code_route(code: str) -> dict:
    locale = get_locale_by_code(code)
    if locale is None:
        raise HTTPException(status_code=404, detail={"error": "Locale not found"})
    return locale
