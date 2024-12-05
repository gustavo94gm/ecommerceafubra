export function FaturaListItem({ fatura, onSelect, isSelected }) {
  const valorFatura = parseFloat(fatura.valorTotalFatura);
  const valorPagoClientes = fatura.ctes.reduce(
    (acc, cte) => acc + parseFloat(cte.valorPagoCliente || 0),
    0
  );
  const diferenca = valorPagoClientes - valorFatura;
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <div 
      onClick={() => onSelect(fatura.id)}
      className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
        isSelected 
          ? 'bg-blue-50 border-blue-500 shadow-sm' 
          : 'hover:bg-gray-50 border-gray-200'
      }`}
    >
      <div className="flex justify-between items-center">
        <div>
          <h4 className="font-medium">{fatura.numeroDaFatura}</h4>
          <p className="text-sm text-gray-500">
            {new Date(fatura.dataFatura).toLocaleDateString("pt-BR")}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">
            Valor: {formatCurrency(valorFatura)}
          </p>
          <p className={`text-sm font-medium ${diferenca >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            Diferença: {formatCurrency(diferenca)}
          </p>
          <p className="text-sm text-gray-500">
            CTEs: {fatura.ctes.length}
          </p>
        </div>
      </div>
    </div>
  );
} 