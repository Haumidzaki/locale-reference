import type { Locale, LocaleFilters } from '../types';
import {
  filterMockLocales,
  getMockLocaleByCode,
  getMockRegions,
} from './mockData';

const BASE_URL = '/api';
const USE_MOCKS = true; // переключить на false, когда появится бэкенд

const SIMULATED_DELAY_MS = 300;

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function fetchLocales(
  filters: LocaleFilters,
  signal?: AbortSignal,
): Promise<Locale[]> {
  if (USE_MOCKS) {
    await delay(SIMULATED_DELAY_MS, signal);
    return filterMockLocales(filters);
  }

  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.region) params.set('region', filters.region);

  const query = params.toString();
  const url = `${BASE_URL}/locales${query ? `?${query}` : ''}`;

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new ApiError(
      `Failed to fetch locales: ${response.statusText}`,
      response.status,
    );
  }

  return response.json();
}

export async function fetchLocaleByCode(
  code: string,
  signal?: AbortSignal,
): Promise<Locale> {
  if (USE_MOCKS) {
    await delay(SIMULATED_DELAY_MS, signal);
    const locale = getMockLocaleByCode(code);
    if (!locale) {
      throw new ApiError(`Locale "${code}" not found`, 404);
    }
    return locale;
  }

  const response = await fetch(`${BASE_URL}/locales/${code}`, { signal });

  if (!response.ok) {
    if (response.status === 404) {
      throw new ApiError(`Locale "${code}" not found`, 404);
    }
    throw new ApiError(
      `Failed to fetch locale: ${response.statusText}`,
      response.status,
    );
  }

  return response.json();
}

export async function fetchRegions(signal?: AbortSignal): Promise<string[]> {
  if (USE_MOCKS) {
    await delay(SIMULATED_DELAY_MS, signal);
    return getMockRegions();
  }

  const response = await fetch(`${BASE_URL}/regions`, { signal });

  if (!response.ok) {
    throw new ApiError(
      `Failed to fetch regions: ${response.statusText}`,
      response.status,
    );
  }

  return response.json();
}
