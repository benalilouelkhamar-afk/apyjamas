import { useCallback, useEffect, useRef, useState } from "react";

/*
 * Exécute une fonction asynchrone et expose { data, error, loading, reload }.
 * La requête est relancée quand une valeur de `deps` change ou quand on appelle reload().
 */
export function useAsync(fn, deps = []) {
  const [tick, setTick] = useState(0);
  const key = JSON.stringify(deps) + "#" + tick;
  const fnRef = useRef(fn);
  useEffect(() => { fnRef.current = fn; });

  const [state, setState] = useState({ key: null, data: null, error: null });
  useEffect(() => {
    let actif = true;
    fnRef.current()
      .then((data) => actif && setState({ key, data, error: null }))
      .catch((error) => actif && setState({ key, data: null, error }));
    return () => { actif = false; };
  }, [key]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data: state.data, error: state.error, loading: state.key !== key, reload };
}
