export function StatsDisplay({ stats, formatValue }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-lg">
      <div>
        <h3 className="text-sm font-medium text-gray-500">Total de CTEs</h3>
        <p className="text-2xl font-semibold">{stats.total}</p>
      </div>
      <div>
        <h3 className="text-sm font-medium text-gray-500">Valor Total Cliente</h3>
        <p className="text-2xl font-semibold">{formatValue(stats.totalValorCliente)}</p>
      </div>
      <div>
        <h3 className="text-sm font-medium text-gray-500">Valor Total CTE</h3>
        <p className="text-2xl font-semibold">{formatValue(stats.totalValorCte)}</p>
      </div>
      <div>
        <h3 className="text-sm font-medium text-gray-500">Diferença Total</h3>
        <p className={`text-2xl font-semibold ${stats.totalDiferenca < 0 ? 'text-red-500' : 'text-green-500'}`}>
          {formatValue(stats.totalDiferenca)}
        </p>
      </div>
    </div>
  );
} 