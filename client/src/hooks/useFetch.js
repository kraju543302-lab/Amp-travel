import { useCallback, useEffect, useRef, useState } from 'react';
import { errorMessage } from '../utils/helpers';

/**
 * Runs an async loader and tracks data / loading / error state.
 * `loader` receives an AbortSignal; re-runs whenever `deps` change or reload() is called.
 */
export default function useFetch(loader, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const run = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const result = await loaderRef.current(signal);
      if (!signal?.aborted) setData(result);
    } catch (err) {
      if (signal?.aborted || err?.code === 'ERR_CANCELED') return;
      setError(errorMessage(err, 'Could not load data.'));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {

    const controller = new AbortController();
    run(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const reload = useCallback(() => run(), [run]);

  return { data, loading, error, reload, setData };
}
