import { useState, useCallback } from 'react';

export function useFilters(initialFilters = {}) {
  const [filters, setFilters] = useState({
    searchTerm: '',
    selectedTransportadora: 'all',
    marketplaceFilter: 'all',
    filter: 'all',
    sortOrder: 'none',
    ...initialFilters
  });

  const clearFilter = useCallback((filterName) => {
    const defaultValues = {
      searchTerm: '',
      selectedTransportadora: 'all',
      marketplaceFilter: 'all',
      filter: 'all',
      sortOrder: 'none'
    };

    setFilters(prev => ({
      ...prev,
      [filterName]: defaultValues[filterName]
    }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilters({
      searchTerm: '',
      selectedTransportadora: 'all',
      marketplaceFilter: 'all',
      filter: 'all',
      sortOrder: 'none'
    });
  }, []);

  const updateFilter = useCallback((filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  }, []);

  return {
    filters,
    clearFilter,
    clearAllFilters,
    updateFilter
  };
} 