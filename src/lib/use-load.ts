import { useCallback, useEffect, useState } from 'react';

/** Runs an async loader when `key` changes. Late answers from an older key are ignored. */
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [state, setState] = useState<{ key: string; data?: T; error?: boolean }>({ key });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setState({ key });
    load().then(
      (data) => current && setState({ key, data }),
      () => current && setState({ key, error: true }),
    );
    return () => {
      current = false;
    };
  }, [key, attempt]);

  const fresh = state.key === key;
  return {
    data: fresh ? state.data : undefined,
    error: fresh && !!state.error,
    retry: useCallback(() => setAttempt((n) => n + 1), []),
  };
}
