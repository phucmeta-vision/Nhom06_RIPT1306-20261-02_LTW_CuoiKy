import { useState, useEffect, useCallback } from 'react';

const useFetch = (fetcher, deps = [], options = {}) => {
  const { immediate = true, initialData = null } = options;
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(Boolean(immediate));
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetcher(...args);
      setData(response);
      return response;
    } catch (err) {
      setError(err?.message || 'Không thể tải dữ liệu');
      return null;
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    let isMounted = true;
    if (!immediate) {
      return undefined;
    }

    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetcher();
        if (isMounted) {
          setData(response);
        }
      } catch (err) {
        if (isMounted) {
          setError(err?.message || 'Không thể tải dữ liệu');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    run();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [execute, immediate]);

  return { data, loading, error, refetch: execute, setData };
};

export default useFetch;
