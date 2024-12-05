import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { FaturaListItem } from "./FaturaListItem";

const formatCurrency = (value) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
};

export function TransportadoraAnalytics({ 
  faturas = [], 
  selectedFaturas = [], 
  onFaturaSelect 
}) {
  const [sortBy, setSortBy] = useState("date");

  const analytics = useMemo(() => {
    const totalFaturas = faturas.length;
    let valorTotal = 0;
    let diferencaTotal = 0;
    let faturasPositivas = 0;
    let faturasNegativas = 0;
    let maiorDiferencaPositiva = { valor: 0, fatura: null };
    let maiorDiferencaNegativa = { valor: 0, fatura: null };

    faturas.forEach((fatura) => {
      const valorFatura = parseFloat(fatura.valorTotalFatura);
      const valorPagoClientes = fatura.ctes.reduce(
        (acc, cte) => acc + parseFloat(cte.valorPagoCliente),
        0
      );
      const diferenca = valorPagoClientes - valorFatura;

      valorTotal += valorFatura;
      diferencaTotal += diferenca;

      if (diferenca > 0) {
        faturasPositivas++;
        if (diferenca > maiorDiferencaPositiva.valor) {
          maiorDiferencaPositiva = { valor: diferenca, fatura };
        }
      } else if (diferenca < 0) {
        faturasNegativas++;
        if (diferenca < maiorDiferencaNegativa.valor) {
          maiorDiferencaNegativa = { valor: diferenca, fatura };
        }
      }
    });

    return {
      totalFaturas,
      valorTotal,
      diferencaTotal,
      faturasPositivas,
      faturasNegativas,
      maiorDiferencaPositiva,
      maiorDiferencaNegativa,
    };
  }, [faturas]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Resumo Geral</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2">
              <div>
                <dt className="text-sm text-gray-500">Total de Faturas</dt>
                <dd className="text-2xl font-bold">{analytics.totalFaturas}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">
                  Valor Total das Faturas
                </dt>
                <dd className="text-2xl font-bold">
                  {formatCurrency(analytics.valorTotal)}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Análise de Diferenças</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2">
              <div>
                <dt className="text-sm text-gray-500">Diferença Total</dt>
                <dd
                  className={`text-2xl font-bold ${
                    analytics.diferencaTotal >= 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {formatCurrency(analytics.diferencaTotal)}
                </dd>
              </div>
              <div className="flex justify-between">
                <div>
                  <dt className="text-sm text-gray-500">Faturas Positivas</dt>
                  <dd className="text-xl font-bold text-green-600">
                    {analytics.faturasPositivas}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Faturas Negativas</dt>
                  <dd className="text-xl font-bold text-red-600">
                    {analytics.faturasNegativas}
                  </dd>
                </div>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Maiores Diferenças</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4">
              <div>
                <dt className="text-sm text-gray-500">Maior Lucro</dt>
                <dd className="text-xl font-bold text-green-600">
                  {formatCurrency(analytics.maiorDiferencaPositiva.valor)}
                </dd>
                <dd className="text-sm text-gray-600">
                  Fatura:{" "}
                  {analytics.maiorDiferencaPositiva.fatura?.numeroDaFatura}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Maior Prejuízo</dt>
                <dd className="text-xl font-bold text-red-600">
                  {formatCurrency(
                    Math.abs(analytics.maiorDiferencaNegativa.valor)
                  )}
                </dd>
                <dd className="text-sm text-gray-600">
                  Fatura:{" "}
                  {analytics.maiorDiferencaNegativa.fatura?.numeroDaFatura}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Lista de Faturas</CardTitle>
            <div className="flex items-center space-x-2">
              <Select
                defaultValue="date"
                onValueChange={(value) => setSortBy(value)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Data</SelectItem>
                  <SelectItem value="value">Valor</SelectItem>
                  <SelectItem value="difference">Diferença</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
              {faturas
                .sort((a, b) => {
                  switch (sortBy) {
                    case "value":
                      return (
                        parseFloat(b.valorTotalFatura) -
                        parseFloat(a.valorTotalFatura)
                      );
                    case "difference":
                      const diffA =
                        a.ctes.reduce(
                          (acc, cte) => acc + parseFloat(cte.valorPagoCliente),
                          0
                        ) - parseFloat(a.valorTotalFatura);
                      const diffB =
                        b.ctes.reduce(
                          (acc, cte) => acc + parseFloat(cte.valorPagoCliente),
                          0
                        ) - parseFloat(b.valorTotalFatura);
                      return diffB - diffA;
                    default:
                      return new Date(b.dataFatura) - new Date(a.dataFatura);
                  }
                })
                .map((fatura) => (
                  <FaturaListItem
                    key={fatura.id}
                    fatura={fatura}
                    isSelected={selectedFaturas.includes(fatura.id)}
                    onSelect={onFaturaSelect}
                  />
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
