import { useMemo } from 'react';

export function useTransportadoraFilter() {
  const normalizeTransportadoraName = (name) => {
    if (!name) return '';
    return name.toLowerCase().replace(/\s+/g, '_');
  };

  const compareTransportadoraNames = (cteName, selectedName) => {
    const normalizedCteName = normalizeTransportadoraName(cteName);
    const normalizedSelectedName = normalizeTransportadoraName(selectedName);
    return normalizedCteName === normalizedSelectedName;
  };

  return {
    normalizeTransportadoraName,
    compareTransportadoraNames
  };
} 