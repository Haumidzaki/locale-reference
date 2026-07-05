from typing import Optional

from pydantic import BaseModel


class Locale(BaseModel):
    code: str
    language: str
    country: str
    currency: str
    tld: str
    countryCode: str
    timezone: Optional[str] = None
    capital: Optional[str] = None
    region: Optional[str] = None
