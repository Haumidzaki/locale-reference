import type { Locale } from '../types';

export const mockLocales: Locale[] = [
  {
    code: 'en-AU',
    language: 'English',
    country: 'Australia',
    currency: 'AUD',
    tld: '.au',
    countryCode: 'AU',
    timezone: 'Australia/Sydney',
    capital: 'Canberra',
    region: 'Oceania',
  },
  {
    code: 'en-GB',
    language: 'English',
    country: 'United Kingdom',
    currency: 'GBP',
    tld: '.uk',
    countryCode: 'GB',
    timezone: 'Europe/London',
    capital: 'London',
    region: 'Europe',
  },
  {
    code: 'en-US',
    language: 'English',
    country: 'United States',
    currency: 'USD',
    tld: '.us',
    countryCode: 'US',
    timezone: 'America/New_York',
    capital: 'Washington, D.C.',
    region: 'Americas',
  },
  {
    code: 'de-DE',
    language: 'German',
    country: 'Germany',
    currency: 'EUR',
    tld: '.de',
    countryCode: 'DE',
    timezone: 'Europe/Berlin',
    capital: 'Berlin',
    region: 'Europe',
  },
  {
    code: 'fr-FR',
    language: 'French',
    country: 'France',
    currency: 'EUR',
    tld: '.fr',
    countryCode: 'FR',
    timezone: 'Europe/Paris',
    capital: 'Paris',
    region: 'Europe',
  },
  {
    code: 'ja-JP',
    language: 'Japanese',
    country: 'Japan',
    currency: 'JPY',
    tld: '.jp',
    countryCode: 'JP',
    timezone: 'Asia/Tokyo',
    capital: 'Tokyo',
    region: 'Asia',
  },
  {
    code: 'zh-CN',
    language: 'Chinese',
    country: 'China',
    currency: 'CNY',
    tld: '.cn',
    countryCode: 'CN',
    timezone: 'Asia/Shanghai',
    capital: 'Beijing',
    region: 'Asia',
  },
  {
    code: 'ko-KR',
    language: 'Korean',
    country: 'South Korea',
    currency: 'KRW',
    tld: '.kr',
    countryCode: 'KR',
    timezone: 'Asia/Seoul',
    capital: 'Seoul',
    region: 'Asia',
  },
  {
    code: 'pt-BR',
    language: 'Portuguese',
    country: 'Brazil',
    currency: 'BRL',
    tld: '.br',
    countryCode: 'BR',
    timezone: 'America/Sao_Paulo',
    capital: 'Brasília',
    region: 'Americas',
  },
  {
    code: 'es-ES',
    language: 'Spanish',
    country: 'Spain',
    currency: 'EUR',
    tld: '.es',
    countryCode: 'ES',
    timezone: 'Europe/Madrid',
    capital: 'Madrid',
    region: 'Europe',
  },
  {
    code: 'es-MX',
    language: 'Spanish',
    country: 'Mexico',
    currency: 'MXN',
    tld: '.mx',
    countryCode: 'MX',
    timezone: 'America/Mexico_City',
    capital: 'Mexico City',
    region: 'Americas',
  },
  {
    code: 'it-IT',
    language: 'Italian',
    country: 'Italy',
    currency: 'EUR',
    tld: '.it',
    countryCode: 'IT',
    timezone: 'Europe/Rome',
    capital: 'Rome',
    region: 'Europe',
  },
  {
    code: 'ru-RU',
    language: 'Russian',
    country: 'Russia',
    currency: 'RUB',
    tld: '.ru',
    countryCode: 'RU',
    timezone: 'Europe/Moscow',
    capital: 'Moscow',
    region: 'Europe',
  },
  {
    code: 'ar-SA',
    language: 'Arabic',
    country: 'Saudi Arabia',
    currency: 'SAR',
    tld: '.sa',
    countryCode: 'SA',
    timezone: 'Asia/Riyadh',
    capital: 'Riyadh',
    region: 'Asia',
  },
  {
    code: 'nl-NL',
    language: 'Dutch',
    country: 'Netherlands',
    currency: 'EUR',
    tld: '.nl',
    countryCode: 'NL',
    timezone: 'Europe/Amsterdam',
    capital: 'Amsterdam',
    region: 'Europe',
  },
  {
    code: 'sv-SE',
    language: 'Swedish',
    country: 'Sweden',
    currency: 'SEK',
    tld: '.se',
    countryCode: 'SE',
    timezone: 'Europe/Stockholm',
    capital: 'Stockholm',
    region: 'Europe',
  },
  {
    code: 'th-TH',
    language: 'Thai',
    country: 'Thailand',
    currency: 'THB',
    tld: '.th',
    countryCode: 'TH',
    timezone: 'Asia/Bangkok',
    capital: 'Bangkok',
    region: 'Asia',
  },
  {
    code: 'en-IN',
    language: 'English',
    country: 'India',
    currency: 'INR',
    tld: '.in',
    countryCode: 'IN',
    timezone: 'Asia/Kolkata',
    capital: 'New Delhi',
    region: 'Asia',
  },
];

const memoizedRegions = [...new Set(mockLocales.map((l) => l.region!))].sort();

export function getMockRegions(): string[] {
  return memoizedRegions;
}

export function filterMockLocales(filters: {
  search?: string;
  region?: string;
}): Locale[] {
  return mockLocales.filter((locale) => {
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const matches =
        locale.code.toLowerCase().includes(q) ||
        locale.language.toLowerCase().includes(q) ||
        locale.country.toLowerCase().includes(q);
      if (!matches) return false;
    }
    if (filters.region && locale.region !== filters.region) return false;
    return true;
  });
}

export function getMockLocaleByCode(code: string): Locale | undefined {
  return mockLocales.find((l) => l.code === code);
}
