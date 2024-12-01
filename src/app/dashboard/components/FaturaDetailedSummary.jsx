import { Card } from "@/components/ui/card";

export function FaturaDetailedSummary({ fatura }) {
  if (!fatura) return null;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const valorTotalFatura = parseFloat(fatura.valorTotalFatura);
  const valorTotalPagoClientes = fatura.ctes.reduce(
    (acc, cte) => acc + parseFloat(cte.valorPagoCliente || 0),
    0
  );
  const diferenca = valorTotalPagoClientes - valorTotalFatura;

  return (
    <Card className="p-6 mt-4 w-1/2">
      <h3 className="text-xl font-semibold mb-4">Resumo da Fatura {fatura.numeroDaFatura}</h3>
      <div className="space-y-2">
        <p className="flex justify-between">
          <span>Data da Fatura:</span>
          <span>{new Date(fatura.dataFatura).toLocaleDateString()}</span>
        </p>
        <p className="flex justify-between">
          <span>Valor Total da Fatura:</span>
          <span>{formatCurrency(valorTotalFatura)}</span>
        </p>
        <p className="flex justify-between">
          <span>Valor Total Pago pelos Clientes:</span>
          <span>{formatCurrency(valorTotalPagoClientes)}</span>
        </p>
        <p className="flex justify-between font-semibold">
          <span>Diferença:</span>
          <span className={diferenca >= 0 ? "text-green-600" : "text-red-600"}>
            {formatCurrency(diferenca)}
          </span>
        </p>
        <div className="mt-4">
          <h4 className="font-semibold mb-2">CTEs incluídos ({fatura.ctes.length}):</h4>
          <div className="max-h-60 overflow-y-auto">
            {fatura.ctes.map((cte) => (
              <div key={cte.idDoPedido} className="p-2 border-b last:border-b-0">
                <p className="text-sm">ID do Pedido: {cte.idDoPedido}</p>
                <p className="text-sm">Valor Pago: {formatCurrency(parseFloat(cte.valorPagoCliente))}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
} 