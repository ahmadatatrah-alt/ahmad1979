import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { I18nManager } from 'react-native';
import { keyOf } from './recommend';
import { strings, type StringKey } from './strings';
import type { Lang, Title } from './types';

interface AppState {
  lang: Lang;
  toggleLang: () => void;
  t: (key: StringKey) => string;
  row: 'row' | 'row-reverse';
  align: 'left' | 'right';
  flip: boolean;
  favorites: Title[];
  isFavorite: (title: Title) => boolean;
  toggleFavorite: (title: Title) => void;
}

const Context = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(getLocales()[0]?.languageCode === 'ar' ? 'ar' : 'en');
  const [favorites, setFavorites] = useState<Title[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.multiGet(['lang', 'favorites'])
      .then(([[, savedLang], [, savedFavorites]]) => {
        if (savedLang === 'ar' || savedLang === 'en') setLang(savedLang);
        if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem('favorites', JSON.stringify(favorites)).catch(() => {});
  }, [favorites, ready]);

  const value = useMemo<AppState>(() => {
    // Mirror the layout ourselves so the language can switch without restarting the app.
    // "flip" is true when the wanted direction differs from the one the phone already applies.
    const flip = (lang === 'ar') !== !!I18nManager.getConstants().isRTL;
    return {
      lang,
      toggleLang: () => {
        const next = lang === 'en' ? 'ar' : 'en';
        setLang(next);
        AsyncStorage.setItem('lang', next).catch(() => {});
      },
      t: (key) => strings[lang][key],
      flip,
      row: flip ? 'row-reverse' : 'row',
      align: flip ? 'right' : 'left',
      favorites,
      isFavorite: (title) => favorites.some((f) => keyOf(f) === keyOf(title)),
      toggleFavorite: ({ id, type, name, poster, date, score }) =>
        setFavorites((list) =>
          list.some((f) => keyOf(f) === keyOf({ id, type }))
            ? list.filter((f) => keyOf(f) !== keyOf({ id, type }))
            : [{ id, type, name, poster, date, score }, ...list],
        ),
    };
  }, [lang, favorites]);

  return ready ? <Context.Provider value={value}>{children}</Context.Provider> : null;
}

export function useApp() {
  const value = useContext(Context);
  if (!value) throw new Error('AppProvider is missing');
  return value;
}
