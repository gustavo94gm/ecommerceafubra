import { useCallback } from 'react';

export function useTableFilters(setFilters, queryClient) {
  const handleFilterChange = useCallback((newFilter) => {
    setFilters(prev => ({ ...prev, filter: newFilter }));
    queryClient.invalidateQueries(['ctes', 'filtered']);
  }, [queryClient]);

  const handleSortChange = useCallback((newSort) => {
    setFilters(prev => ({ ...prev, sortOrder: newSort }));
  }, []);

  const handleTransportadoraChange = useCallback((newTransportadora) => {
    setFilters(prev => ({ ...prev, selectedTransportadora: newTransportadora }));
  }, []);

  const handleMarketplaceChange = useCallback((newMarketplace) => {
    setFilters(prev => ({ ...prev, marketplaceFilter: newMarketplace }));
  }, []);

  return {
    handleFilterChange,
    handleSortChange,
    handleTransportadoraChange,
    handleMarketplaceChange,
  };
} 