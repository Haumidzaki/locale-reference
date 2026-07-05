from fastapi import APIRouter

from server.data import get_regions

router = APIRouter()


@router.get("/regions")
def list_regions() -> list[str]:
    return get_regions()
