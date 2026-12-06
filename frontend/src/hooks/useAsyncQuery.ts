"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "@/lib/api_client";

export interface AsyncQueryState<T> {
  data: T | undefined;
  error: string | null;
  isLoading: boolean;
  refetch: () => void;
  updateData: (update: (current: T) => T) => void;
}

export function useAsyncQuery<T>(
  queryKey: string,
  query: () => Promise<T>,
  initialData?: T,
): AsyncQueryState<T> {
  const queryRef = useRef(query);
  const hasDataRef = useRef(initialData !== undefined);
  const lastQueryKeyRef = useRef(queryKey);
  const [reload, setReload] = useState(0);
  const [data, setData] = useState<T | undefined>(initialData);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(initialData === undefined);

  const refetch = useCallback(() => setReload((count) => count + 1), []);
  const updateData = useCallback((update: (current: T) => T) => {
    hasDataRef.current = true;
    setData((current) => (current === undefined ? current : update(current)));
  }, []);

  useEffect(() => {
    queryRef.current = query;
  });

  useEffect(() => {
    let active = true;
    if (lastQueryKeyRef.current !== queryKey) {
      lastQueryKeyRef.current = queryKey;
      hasDataRef.current = false;
      setData(undefined);
    }
    setIsLoading(!hasDataRef.current);
    setError(null);
    queryRef.current()
      .then((result) => {
        if (active) {
          hasDataRef.current = true;
          setData(result);
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(getApiErrorMessage(reason));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [queryKey, reload]);

  return { data, error, isLoading, refetch, updateData };
}
