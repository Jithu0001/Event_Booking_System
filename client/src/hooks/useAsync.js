import { useCallback, useEffect, useRef, useState } from "react";
import { parseApiError } from "../utils/errors";

// Runs an async loader on mount (and when deps change). Ignores stale responses.
export default function useAsync(loader, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const run = useRef(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const load = useCallback(async ({ silent = false } = {}) => {
    const id = ++run.current;
    if (!silent) setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await loaderRef.current();
      if (id === run.current) setState({ data, error: null, loading: false });
    } catch (e) {
      if (id === run.current) setState((s) => ({ data: silent ? s.data : null, error: parseApiError(e), loading: false }));
    }
  }, []);

  useEffect(() => {
    load();
    return () => { run.current++; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { ...state, reload: load, setData: (data) => setState((s) => ({ ...s, data })) };
}
