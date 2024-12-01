import { useMemo } from 'react';

export function useFilters(ctes, valorFilter, sortOrder, searchTerm) {
  return useMemo(() => {
    let filteredCtes = [...ctes];

    switch (valorFilter) {
      case "zero":
        filteredCtes = filteredCtes.filter((cte) => cte.valorPagoCliente === 0);
        break;
      case "positive":
        filteredCtes = filteredCtes.filter((cte) => cte.valorPagoCliente > 0);
        break;
      case "negative":
        filteredCtes = filteredCtes.filter(
          (cte) => cte.valorPagoCliente - cte.valorCteTransportadora < 0
        );
        break;
      case "noTag":
        filteredCtes = filteredCtes.filter((cte) => !cte.tags);
        break;
    }

    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filteredCtes = filteredCtes.filter((cte) =>
        cte.idDoPedido?.toLowerCase().includes(searchLower)
      );
    }

    if (sortOrder) {
      filteredCtes.sort((a, b) => {
        const diffA = a.valorPagoCliente - a.valorCteTransportadora;
        const diffB = b.valorPagoCliente - b.valorCteTransportadora;

        switch (sortOrder) {
          case "valorAsc":
            return a.valorPagoCliente - b.valorPagoCliente;
          case "valorDesc":
            return b.valorPagoCliente - a.valorPagoCliente;
          case "diffAsc":
            return diffA - diffB;
          case "diffDesc":
            return diffB - diffA;
          default:
            return 0;
        }
      });
    }

    const stats = {
      total: filteredCtes.length,
      totalValorCliente: filteredCtes.reduce(
        (sum, cte) => sum + (cte.valorPagoCliente || 0),
        0
      ),
      totalValorCte: filteredCtes.reduce(
        (sum, cte) => sum + (cte.valorCteTransportadora || 0),
        0
      ),
    };
    
    stats.totalDiferenca = stats.totalValorCliente - stats.totalValorCte;

    return { filteredCtes, stats };
  }, [ctes, valorFilter, sortOrder, searchTerm]);
} 