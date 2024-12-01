export const calculateTotaisPorMes = (faturas) => {
  const totaisPorMesCalculados = {};

  faturas.forEach(fatura => {
    const mesAno = new Date(fatura.dataFatura)
      .toLocaleDateString('pt-BR', { year: 'numeric', month: '2-digit' });

    if (!totaisPorMesCalculados[mesAno]) {
      totaisPorMesCalculados[mesAno] = {
        totalFaturas: 0,
        totalPagoClientes: 0,
        diferenca: 0
      };
    }

    const valorTotalFatura = parseFloat(fatura.valorTotalFatura);
    const totalPagoClientes = fatura.ctes.reduce(
      (acc, cte) => acc + (parseFloat(cte.valorPagoCliente) || 0), 
      0
    );

    totaisPorMesCalculados[mesAno].totalFaturas += valorTotalFatura;
    totaisPorMesCalculados[mesAno].totalPagoClientes += totalPagoClientes;
    totaisPorMesCalculados[mesAno].diferenca = 
      totaisPorMesCalculados[mesAno].totalPagoClientes - 
      totaisPorMesCalculados[mesAno].totalFaturas;
  });

  return totaisPorMesCalculados;
};

export const calculateTotaisPorTransportadora = (faturas) => {
  const totaisPorTransportadora = {};

  faturas.forEach(fatura => {
    const mesAno = new Date(fatura.dataFatura)
      .toLocaleDateString('pt-BR', { year: 'numeric', month: '2-digit' });
    const transportadora = fatura.transportadora.nome;

    if (!totaisPorTransportadora[mesAno]) {
      totaisPorTransportadora[mesAno] = {};
    }

    if (!totaisPorTransportadora[mesAno][transportadora]) {
      totaisPorTransportadora[mesAno][transportadora] = {
        totalFaturas: 0,
        totalPagoClientes: 0,
        diferenca: 0
      };
    }

    const valorTotalFatura = parseFloat(fatura.valorTotalFatura);
    const totalPagoClientes = fatura.ctes.reduce(
      (acc, cte) => acc + (parseFloat(cte.valorPagoCliente) || 0),
      0
    );

    totaisPorTransportadora[mesAno][transportadora].totalFaturas += valorTotalFatura;
    totaisPorTransportadora[mesAno][transportadora].totalPagoClientes += totalPagoClientes;
    totaisPorTransportadora[mesAno][transportadora].diferenca = 
      totaisPorTransportadora[mesAno][transportadora].totalPagoClientes - 
      totaisPorTransportadora[mesAno][transportadora].totalFaturas;
  });

  return totaisPorTransportadora;
};

export const calculateResumoPorPeriodo = (faturas) => {
  const totaisPorTransportadora = faturas.reduce((acc, fatura) => {
    const transportadora = fatura.transportadora.nome;
    if (!acc[transportadora]) {
      acc[transportadora] = {
        totalFaturas: 0,
        totalPagoClientes: 0,
      };
    }

    acc[transportadora].totalFaturas += parseFloat(fatura.valorTotalFatura);
    acc[transportadora].totalPagoClientes += fatura.ctes.reduce(
      (acc, cte) => acc + (parseFloat(cte.valorPagoCliente) || 0),
      0
    );

    return acc;
  }, {});

  const totalFaturas = faturas.reduce(
    (acc, fatura) => acc + parseFloat(fatura.valorTotalFatura),
    0
  ).toFixed(2);

  const totalPagoClientes = faturas.reduce(
    (acc, fatura) => acc + fatura.ctes.reduce(
      (acc, cte) => acc + (parseFloat(cte.valorPagoCliente) || 0),
      0
    ),
    0
  ).toFixed(2);

  const diferenca = (totalPagoClientes - totalFaturas).toFixed(2);

  return {
    totaisPorTransportadora,
    totalFaturas,
    totalPagoClientes,
    diferenca,
  };
};

export const processChartData = (faturas) => {
  const faturasLabels = faturas.map(fatura => fatura.numeroDaFatura);
  const faturasData = faturas.map(fatura => 
    parseFloat(fatura.valorTotalFatura).toFixed(2)
  );

  const ctesData = faturas.flatMap(fatura => fatura.ctes || []);
  const ctesLabels = ctesData.map(cte => cte.idDoPedido);
  const valorPagoClienteData = ctesData.map(cte => 
    parseFloat(cte.valorPagoCliente || 0).toFixed(2)
  );
  const valorCteTransportadoraData = ctesData.map(cte => 
    parseFloat(cte.valorCteTransportadora || 0).toFixed(2)
  );
  const idDoPedidoData = ctesData.map(cte => cte.idDoPedido);

  return {
    faturasLabels,
    faturasData,
    ctesLabels,
    valorPagoClienteData,
    valorCteTransportadoraData,
    idDoPedidoData
  };
};