export interface Locale {
  code: string;
  language: string;
  country: string;
  currency: string;
  tld: string;
  countryCode: string;
  timezone?: string;
  capital?: string;
  region?: string;
}

export interface LocaleFilters {
  search?: string;
  region?: string;
}
