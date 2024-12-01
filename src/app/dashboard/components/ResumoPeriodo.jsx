import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTransportadoraDisplayName } from "@/constants/transportadoras";
const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
};

export function ResumoPeriodo({ faturas = [], dateRange }) {
  const resumo = useMemo(() => {
    if (!dateRange?.[0] || !dateRange?.[1]) return null;

    const faturasNoPeriodo = faturas.filter(fatura => {
      const dataFatura = new Date(fatura.dataFatura);
      return dataFatura >= dateRange[0] && dataFatura <= dateRange[1];
    });

    const totalFaturas = faturasNoPeriodo.reduce(
      (acc, fatura) => acc + parseFloat(fatura.valorTotalFatura), 
      0
    );

    const totalPagoClientes = faturasNoPeriodo.reduce(
      (acc, fatura) => acc + fatura.ctes.reduce(
        (cteAcc, cte) => cteAcc + parseFloat(cte.valorPagoCliente), 
        0
      ), 
      0
    );

    const diferenca = totalPagoClientes - totalFaturas;
    const totalCTEs = faturasNoPeriodo.reduce(
      (acc, fatura) => acc + fatura.ctes.length, 
      0
    );

    const ctesPositivos = faturasNoPeriodo.reduce((acc, fatura) => {
      return acc + fatura.ctes.filter(cte => 
        parseFloat(cte.valorPagoCliente) > parseFloat(cte.valorCteTransportadora)
      ).length;
    }, 0);

    const ctesNegativos = faturasNoPeriodo.reduce((acc, fatura) => {
      return acc + fatura.ctes.filter(cte => 
        parseFloat(cte.valorPagoCliente) < parseFloat(cte.valorCteTransportadora)
      ).length;
    }, 0);

    const resumoPorTransportadora = faturasNoPeriodo.reduce((acc, fatura) => {
      const transportadoraNome = fatura.transportadora.nome;
      if (!acc[transportadoraNome]) {
        acc[transportadoraNome] = {
          faturas: [],
          totalFaturas: 0,
          totalPagoClientes: 0,
          diferenca: 0
        };
      }
      
      const valorPagoClientes = fatura.ctes.reduce(
        (acc, cte) => acc + parseFloat(cte.valorPagoCliente || 0), 
        0
      );
      const valorFatura = parseFloat(fatura.valorTotalFatura);
      const diferenca = valorPagoClientes - valorFatura;

      acc[transportadoraNome].faturas.push({
        numero: fatura.numeroDaFatura,
        valor: valorFatura,
        valorPago: valorPagoClientes,
        diferenca,
        data: new Date(fatura.dataFatura).toLocaleDateString('pt-BR'),
        quantidadeCTEs: fatura.ctes.length
      });
      
      acc[transportadoraNome].totalFaturas += valorFatura;
      acc[transportadoraNome].totalPagoClientes += valorPagoClientes;
      acc[transportadoraNome].diferenca += diferenca;

      return acc;
    }, {});

    return {
      totalFaturas,
      totalPagoClientes,
      diferenca,
      totalCTEs,
      ctesPositivos,
      ctesNegativos,
      quantidadeFaturas: faturasNoPeriodo.length,
      resumoPorTransportadora
    };
  }, [faturas, dateRange]);

  if (!resumo) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Resumo do Período</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="space-y-2">
            <div>
              <dt className="text-sm text-gray-500">Quantidade de Faturas</dt>
              <dd className="text-2xl font-bold">{resumo.quantidadeFaturas}</dd>
            </div>
            <div>
              <dt className="text-sm text-gray-500">Total de CTEs</dt>
              <dd className="text-2xl font-bold">{resumo.totalCTEs}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Valores</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="space-y-2">
            <div>
              <dt className="text-sm text-gray-500">Total em Faturas</dt>
              <dd className="text-2xl font-bold">{formatCurrency(resumo.totalFaturas)}</dd>
            </div>
            <div>
              <dt className="text-sm text-gray-500">Total Pago Clientes</dt>
              <dd className="text-2xl font-bold">{formatCurrency(resumo.totalPagoClientes)}</dd>
            </div>
            <div>
              <dt className="text-sm text-gray-500">Diferença</dt>
              <dd className={`text-2xl font-bold ${resumo.diferenca >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(resumo.diferenca)}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Análise de CTEs</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="space-y-2">
            <div className="flex justify-between">
              <div>
                <dt className="text-sm text-gray-500">CTEs Positivos</dt>
                <dd className="text-xl font-bold text-green-600">{resumo.ctesPositivos}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">CTEs Negativos</dt>
                <dd className="text-xl font-bold text-red-600">{resumo.ctesNegativos}</dd>
              </div>
            </div>
            <div>
              <dt className="text-sm text-gray-500">Taxa de Lucro</dt>
              <dd className="text-xl font-bold">
                {((resumo.ctesPositivos / resumo.totalCTEs) * 100).toFixed(1)}%
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <div className="col-span-full mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Resumo por Transportadora</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {Object.entries(resumo.resumoPorTransportadora).map(([transportadora, dados]) => (
                <div key={transportadora} className="space-y-4">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h3 className="text-lg font-semibold">{getTransportadoraDisplayName(transportadora)}</h3>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Total em Faturas: {formatCurrency(dados.totalFaturas)}</p>
                      <p className="text-sm text-gray-500">Total Pago: {formatCurrency(dados.totalPagoClientes)}</p>
                      <p className={`text-sm font-medium ${dados.diferenca >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        Diferença: {formatCurrency(dados.diferenca)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid gap-4 max-h-[200px] overflow-y-auto">
                    {dados.faturas.map((fatura) => (
                      <div key={fatura.numero} className="grid grid-cols-5 gap-4 text-sm p-2 hover:bg-gray-50 rounded">
                        <div>
                          <span className="text-gray-500">Nº Fatura:</span>
                          <p className="font-medium">{fatura.numero}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Data:</span>
                          <p className="font-medium">{fatura.data}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Valor:</span>
                          <p className="font-medium">{formatCurrency(fatura.valor)}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">CTEs:</span>
                          <p className="font-medium">{fatura.quantidadeCTEs}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Diferença:</span>
                          <p className={`font-medium ${fatura.diferenca >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCurrency(fatura.diferenca)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 