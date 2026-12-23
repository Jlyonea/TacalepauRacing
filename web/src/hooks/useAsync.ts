import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react';

export interface AsyncState<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
  reload: () => void;
}

/** Runs an async loader when the dependencies change and ignores stale responses. */
export function useAsync<T>(loader: () => Promise<T>, deps: DependencyList): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  useEffect(() => {
	let active = true;
	setLoading(true);
	setError(null);
	Promise.resolve()
	  .then(() => loaderRef.current())
	  .then((value) => {
		if (active) {
		  setData(value);
		}
	  })
	  .catch((reason: unknown) => {
		if (active) {
		  setError(reason instanceof Error ? reason.message : String(reason));
		}
	  })
	  .finally(() => {
		if (active) {
		  setLoading(false);
		}
	  });
	return () => {
	  active = false;
	};
  }, [...deps, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);

  return { data, error, loading, reload };
}

export function errorMessage(reason: unknown): string {
  return reason instanceof Error ? reason.message : String(reason);
}
