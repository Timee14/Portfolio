import { useCallback, useEffect, useState } from 'react';
import { PORTFOLIO_DATA, type PortfolioPayload } from '../data/portfolioData';
import { fetchPortfolioWithFallback, type HealthSnapshot } from '../services/apiClient';

interface UsePortfolioDataState {
  data: PortfolioPayload;
  isLoading: boolean;
  source: 'live-api' | 'static-fallback';
  health: HealthSnapshot | null;
  errorMessage: string | null;
  refresh: () => Promise<void>;
}

/**
 * Loads portfolio data from Express API with immediate static fallback so
 * all sections remain readable with zero blocking loading flash.
 */
export function usePortfolioData(): UsePortfolioDataState {
  const [data, setData] = useState<PortfolioPayload>(PORTFOLIO_DATA);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [source, setSource] = useState<'live-api' | 'static-fallback'>('static-fallback');
  const [health, setHealth] = useState<HealthSnapshot | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    const result = await fetchPortfolioWithFallback();
    setData(result.data);
    setSource(result.source);
    setHealth(result.health);
    setErrorMessage(result.errorMessage);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    data,
    isLoading,
    source,
    health,
    errorMessage,
    refresh: load,
  };
}
