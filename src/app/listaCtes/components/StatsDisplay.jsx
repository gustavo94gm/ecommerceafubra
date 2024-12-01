import { Card, CardContent } from "@/components/ui/card";

export function StatsDisplay({ totals }) {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardContent className="p-4">
          <p className="text-sm text-gray-500">Total de CTEs</p>
          <p className="text-2xl font-bold">{totals.totalCtes}</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <p className="text-sm text-gray-500">Valor Total Transportadora</p>
          <p className="text-2xl font-bold">{formatCurrency(totals.totalValorTransportadoras)}</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <p className="text-sm text-gray-500">Valor Total Cliente</p>
          <p className="text-2xl font-bold">{formatCurrency(totals.totalValorClientes)}</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <p className="text-sm text-gray-500">Diferença Total</p>
          <p className={`text-2xl font-bold ${totals.totalDiferenca < 0 ? 'text-red-500' : 'text-green-500'}`}>
            {formatCurrency(totals.totalDiferenca)}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}