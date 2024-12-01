export const calculateDifference = (valorCte, valorPagoCliente) => {
  return valorPagoCliente - valorCte;
};

export const filterCtes = (ctes, filter, calculateDifference) => {
  if (!filter) return ctes;

  return ctes.filter((cte) => {
    const difference = calculateDifference(
      cte.valorCteTransportadora,
      cte.valorPagoCliente
    );
    return filter === "positive" ? difference > 0 : difference < 0;
  });
};

export const sortCtes = (ctes, sortOrder, calculateDifference) => {
  if (!sortOrder) return ctes;

  return ctes.sort((a, b) => {
    const differenceA = calculateDifference(
      a.valorCteTransportadora,
      a.valorPagoCliente
    );
    const differenceB = calculateDifference(
      b.valorCteTransportadora,
      b.valorPagoCliente
    );
    if (sortOrder === "asc") {
      return differenceA - differenceB;
    } else if (sortOrder === "desc") {
      return differenceB - differenceA;
    }
    return 0;
  });
};

export function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}
