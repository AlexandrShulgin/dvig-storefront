'use client';

import { useState, useEffect, useCallback } from 'react';
import { isAxiosError } from 'axios';
import { City, getCities, getCurrentLocation } from '@/app/api/geo';
import { CITY_STORAGE_KEY, CITY_COOKIE_KEY } from '@/app/api/geo/location';
import { setUserCity as apiSetUserCity } from '@/app/api/user/city';
import { updateCurrentUser } from '@/app/api/user/user';
import { useAuthStore } from '@/store/authStore';

const setCookie = (name: string, value: string, days: number = 30) => {
  if (typeof document === 'undefined') return;
  if (typeof localStorage !== 'undefined' && localStorage.getItem('cookie_consent') !== 'true') {
    return;
  }
  const date = new Date();
  date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
  const expires = "; expires=" + date.toUTCString();
  document.cookie = name + "=" + (value || "") + expires + "; path=/";
};

let initialCityRequest: Promise<City | null> | undefined;
let retryCityLookupAfter = 0;

async function detectInitialCity(): Promise<City | null> {
  try {
    const city = await getCurrentLocation();
    if (city?.id) return city;
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined;
    if (status !== 400 && status !== 404 && status !== 429) {
      console.warn('IP city detection failed', error);
    }
  }

  try {
    const { items } = await getCities({ page_size: 100 });
    return items.find((city) => city.id === 41) ?? items[0] ?? null;
  } catch (error) {
    if (!isAxiosError(error) || error.response?.status !== 429) {
      console.warn('Could not load the default city', error);
    }
    return null;
  }
}

function getInitialCity() {
  if (Date.now() < retryCityLookupAfter) return Promise.resolve(null);

  initialCityRequest ??= detectInitialCity()
    .then((city) => {
      if (!city) retryCityLookupAfter = Date.now() + 60_000;
      return city;
    })
    .finally(() => { initialCityRequest = undefined; });
  return initialCityRequest;
}

export const useLocation = () => {
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistCity = useCallback(async (city: City, options: { reload?: boolean, syncServer?: boolean } = {}) => {
    setSelectedCity(city);

    if (typeof window !== 'undefined') {
      localStorage.setItem(CITY_STORAGE_KEY, JSON.stringify(city));
      setCookie(CITY_COOKIE_KEY, city.id.toString());

      if (options.reload) {
        window.location.reload();
        return;
      }
    }

    if (options.syncServer !== false) {
      try {
        await apiSetUserCity(city.id);
        
        const isAuthorized = useAuthStore.getState().isAuthorized;
        if (isAuthorized) {
          await updateCurrentUser({ city_id: city.id });
        }
      } catch (e) {
        console.error('Failed to sync city with server', e);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;

    const init = async () => {
      let city: City | null = null;
      try {
        const stored = localStorage.getItem(CITY_STORAGE_KEY);
        if (stored) city = JSON.parse(stored);
      } catch (error) {
        console.warn('Could not read the saved city', error);
      }

      try {
        city ??= await getInitialCity();
        if (active && city) await persistCity(city, { syncServer: false });
      } catch (error) {
        console.warn('Could not restore the city', error);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void init();
    return () => { active = false; };
  }, [persistCity]);

  useEffect(() => {
    const handleConsentAccepted = () => {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(CITY_STORAGE_KEY);
        if (saved) {
          try {
            const city = JSON.parse(saved);
            if (city?.id) {
              setCookie(CITY_COOKIE_KEY, city.id.toString());
            }
          } catch {
          }
        }
      }
    };

    window.addEventListener('cookie_consent_accepted', handleConsentAccepted);
    return () => {
      window.removeEventListener('cookie_consent_accepted', handleConsentAccepted);
    };
  }, []);

  const changeCity = useCallback(async (city: City, options: { syncServer?: boolean } = {}) => {
    await persistCity(city, { reload: true, syncServer: options.syncServer !== false });
  }, [persistCity]);

  return { selectedCity, changeCity, isLoading };
};
