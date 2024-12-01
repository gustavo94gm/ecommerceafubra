import { useMemo } from "react";
import { detectMarketplace } from "../utils/marketplace";

export function useTableCalculations(faturas, filters) {
  return useMemo(() => {
    let filteredCtes = [];
    let totals = {
      totalValorClientes: 0,
      totalValorTransportadoras: 0,
      totalDiferenca: 0,
      totalCtes: 0,
    };

    faturas.forEach((fatura) => {
      if (fatura.ctes) {
        const ctesWithValidValues = fatura.ctes.map((cte) => ({
          ...cte,
          valorPagoCliente: Number(cte.valorPagoCliente) || 0,
          valorCteTransportadora: Number(cte.valorCteTransportadora) || 0,
        }));
        filteredCtes.push(...ctesWithValidValues);
      }
    });

    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      filteredCtes = filteredCtes.filter((cte) =>
        cte.idDoPedido?.toLowerCase().includes(searchLower)
      );
    }

    if (filters.selectedTransportadora !== "all") {
      filteredCtes = filteredCtes.filter(
        (cte) => cte.transportadora?.nome === filters.selectedTransportadora
      );
    }

    if (filters.marketplaceFilter !== "all") {
      filteredCtes = filteredCtes.filter(
        (cte) => detectMarketplace(cte.idDoPedido) === filters.marketplaceFilter
      );
    }

    switch (filters.filter) {
      case "zero":
        filteredCtes = filteredCtes.filter((cte) => cte.valorPagoCliente === 0);
        break;
      case "positive":
        filteredCtes = filteredCtes.filter(
          (cte) => cte.valorPagoCliente - cte.valorCteTransportadora > 0
        );
        break;
      case "negative":
        filteredCtes = filteredCtes.filter(
          (cte) => cte.valorPagoCliente - cte.valorCteTransportadora < 0
        );
        break;
    }

    if (filters.sortOrder !== "none") {
      filteredCtes.sort((a, b) => {
        const diffA = a.valorPagoCliente - a.valorCteTransportadora;
        const diffB = b.valorPagoCliente - b.valorCteTransportadora;

        switch (filters.sortOrder) {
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

    let calculatedTotals = filteredCtes.reduce(
      (acc, cte) => {
        const valorCliente = Number(cte.valorPagoCliente) || 0;
        const valorTransportadora = Number(cte.valorCteTransportadora) || 0;

        return {
          totalValorClientes: acc.totalValorClientes + valorCliente,
          totalValorTransportadoras:
            acc.totalValorTransportadoras + valorTransportadora,
          totalCtes: acc.totalCtes + 1,
        };
      },
      {
        totalValorClientes: 0,
        totalValorTransportadoras: 0,
        totalCtes: 0,
      }
    );

    calculatedTotals.totalDiferenca =
      calculatedTotals.totalValorClientes -
      calculatedTotals.totalValorTransportadoras;

    return {
      filteredCtes,
      totals: {
        totalValorClientes: Number(
          calculatedTotals.totalValorClientes.toFixed(2)
        ),
        totalValorTransportadoras: Number(
          calculatedTotals.totalValorTransportadoras.toFixed(2)
        ),
        totalDiferenca: Number(calculatedTotals.totalDiferenca.toFixed(2)),
        totalCtes: calculatedTotals.totalCtes,
      },
    };
  }, [faturas, filters]);
}
