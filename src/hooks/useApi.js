/**
 * API HOOKS — Corrigé pour éliminer les boucles infinies de re-render.
 *
 * Corrections appliquées :
 *   - useRef pour stocker la dernière référence de apiFunction
 *   - useCallback avec dépendances minimales (fonctions stables)
 *   - Suppression des spread operators dans les tableaux de dépendances
 *   - useApiPolling : refetch stable via ref
 */

import { useState, useEffect, useCallback, useRef } from 'react';

/* =====================================================================
   useApi — Hook générique avec exécution manuelle
   ===================================================================== */
export const useApi = (apiFunction, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Ref pour garder la dernière apiFunction sans provoquer de re-render
  const apiFnRef = useRef(apiFunction);
  apiFnRef.current = apiFunction;

  const execute = useCallback(async (...args) => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiFnRef.current(...args);
      setData(result);
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []); // stable — utilise le ref

  useEffect(() => {
    if (dependencies.length > 0) {
      execute();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies); // dépendances plates, sans spread

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, execute, reset };
};

/* =====================================================================
   useApiData — Chargement automatique au montage / changement de deps
   ===================================================================== */
export const useApiData = (apiFunction, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Ref pour garder la dernière apiFunction sans provoquer de re-render
  const apiFnRef = useRef(apiFunction);
  apiFnRef.current = apiFunction;

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await apiFnRef.current();
        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err);
          console.error('API Error:', err);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies); // dépendances plates, sans spread, sans apiFunction

  // refetch stable — utilise le ref, pas besoin de dépendre de apiFunction
  const refetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiFnRef.current();
      setData(result);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []); // stable

  return { data, loading, error, refetch };
};

/* =====================================================================
   useApiMutation — Opérations POST / PUT / DELETE
   ===================================================================== */
export const useApiMutation = (apiFunction) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const apiFnRef = useRef(apiFunction);
  apiFnRef.current = apiFunction;

  const mutate = useCallback(async (...args) => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiFnRef.current(...args);
      setData(result);
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []); // stable

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { mutate, loading, error, data, reset };
};

/* =====================================================================
   useApiPagination — Chargement paginé
   ===================================================================== */
export const useApiPagination = (apiFunction, initialPage = 1, pageSize = 10) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(true);

  const apiFnRef = useRef(apiFunction);
  apiFnRef.current = apiFunction;

  const fetchPage = useCallback(async (pageNum) => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiFnRef.current({ page: pageNum, limit: pageSize });

      if (pageNum === 1) {
        setData(result);
      } else {
        setData(prevData => ({
          ...result,
          data: [...(prevData?.data || []), ...result.data],
        }));
      }

      setHasMore(result.data?.length === pageSize);
      setPage(pageNum + 1);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [pageSize]); // stable — apiFunction via ref

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchPage(page);
    }
  }, [fetchPage, loading, hasMore, page]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
    setPage(initialPage);
    setHasMore(true);
  }, [initialPage]);

  useEffect(() => {
    fetchPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchPage]);

  return { data, loading, error, loadMore, reset, hasMore };
};

/* =====================================================================
   useApiPolling — Rafraîchissement automatique par intervalle
   ===================================================================== */
export const useApiPolling = (apiFunction, interval = 30000, dependencies = []) => {
  const { data, loading, error, refetch } = useApiData(apiFunction, dependencies);

  // Ref pour garder la dernière refetch sans changer les deps du setInterval
  const refetchRef = useRef(refetch);
  refetchRef.current = refetch;

  useEffect(() => {
    const pollInterval = setInterval(() => {
      refetchRef.current();
    }, interval);

    return () => clearInterval(pollInterval);
  }, [interval]); // interval唯一的 dépendance — refetch via ref

  return { data, loading, error, refetch };
};

/* =====================================================================
   useApiError — Gestion centralisée des erreurs
   ===================================================================== */
export const useApiError = () => {
  const [error, setError] = useState(null);

  const handleError = useCallback((err) => {
    setError(err);
    console.error('API Error:', err);

    if (err.response) {
      switch (err.response.status) {
        case 400: console.error('Bad Request:', err.response.data); break;
        case 401: console.error('Unauthorized:', err.response.data); break;
        case 403: console.error('Forbidden:', err.response.data); break;
        case 404: console.error('Not Found:', err.response.data); break;
        case 500: console.error('Server Error:', err.response.data); break;
        default:  console.error('Unknown Error:', err.response.data);
      }
    } else if (err.request) {
      console.error('Network Error:', err.message);
    } else {
      console.error('Config Error:', err.message);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return { error, handleError, clearError };
};

export default {
  useApi,
  useApiData,
  useApiMutation,
  useApiPagination,
  useApiPolling,
  useApiError,
};