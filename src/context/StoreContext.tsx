import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_STORE_DATA } from '../data/seed';
import { loadStoreData } from '../lib/storage';
import type { StoreData } from '../types/store';

interface StoreContextValue {
  store: StoreData;
  loading: boolean;
  refreshStore: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue>({
  store: DEFAULT_STORE_DATA,
  loading: true,
  refreshStore: async () => {},
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<StoreData>(DEFAULT_STORE_DATA);
  const [loading, setLoading] = useState(true);

  const refreshStore = useCallback(async () => {
    const data = await loadStoreData();
    setStore(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  return (
    <StoreContext.Provider value={{ store, loading, refreshStore }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
