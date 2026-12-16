import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

const today = () => new Date().toDateString();

/** Changes when a new day starts, including while the app was left in the background. */
export function useToday() {
  const [day, setDay] = useState(today);
  useEffect(() => {
    const check = () => setDay(today());
    const listener = AppState.addEventListener('change', (state) => state === 'active' && check());
    const timer = setInterval(check, 15 * 60 * 1000);
    return () => {
      listener.remove();
      clearInterval(timer);
    };
  }, []);
  return day;
}
