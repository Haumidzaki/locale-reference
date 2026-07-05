import json
import os
from functools import lru_cache

_DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "locales.json")


@lru_cache(maxsize=1)
def load_locales() -> list[dict]:
    """Load locales from JSON file. Cached after first read."""
    try:
        with open(_DATA_PATH, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        raise RuntimeError(f"Data file not found: {_DATA_PATH}")
    except json.JSONDecodeError as e:
        raise RuntimeError(f"Invalid JSON in data file: {e}")
    except PermissionError:
        raise RuntimeError(f"Permission denied reading data file: {_DATA_PATH}")


def get_regions() -> list[str]:
    """Return sorted unique regions from locales data."""
    locales = load_locales()
    return sorted({loc["region"] for loc in locales if "region" in loc})


def get_locale_by_code(code: str) -> dict | None:
    """Find a locale by its code. Returns None if not found."""
    for loc in load_locales():
        if loc.get("code") == code:
            return loc
    return None


def filter_locales(
    search: str | None = None,
    region: str | None = None,
) -> list[dict]:
    """Filter locales by search term and/or region."""
    locales = load_locales()

    if search:
        q = search.lower()
        locales = [
            loc
            for loc in locales
            if q in loc.get("code", "").lower()
            or q in loc.get("language", "").lower()
            or q in loc.get("country", "").lower()
        ]

    if region:
        locales = [loc for loc in locales if loc.get("region") == region]

    return locales
