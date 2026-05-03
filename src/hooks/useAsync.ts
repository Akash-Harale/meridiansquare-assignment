import { useState, useCallback } from 'react';
import type { LoadingState } from '../types';

/**
 * useAsync — generic hook for wrapping async operations.
 * Tracks loading state, data, and error in one place.
 */
export function useAsync<T, A extends unknown[]>(
  asyncFn: (...args: A) => Promise<T>
) {
  const [state, setState] = useState<{
    status: LoadingState;
    data: T | null;
    error: string | null;
  }>({ status: 'idle', data: null, error: null });

  const execute = useCallback(
    async (...args: A) => {
      setState({ status: 'loading', data: null, error: null });
      try {
        const result = await asyncFn(...args);
        setState({ status: 'success', data: result, error: null });
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
        setState({ status: 'error', data: null, error: message });
        throw err;
      }
    },
    [asyncFn]
  );

  return { ...state, execute };
}

/**
 * useCountdown — drives the OTP resend timer.
 */
export function useCountdown(initialSeconds: number) {
  const [seconds, setSeconds] = useState(0);
  const [active, setActive] = useState(false);

  const start = useCallback(() => {
    setSeconds(initialSeconds);
    setActive(true);
    const interval = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [initialSeconds]);

  return { seconds, active, start };
}
