export const formatCurrency = (value) => {
  if (typeof value !== 'number') return '-';
  
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
};

export const formatDate = (date, includeTime = false) => {
  if (!date) return '-';
  
  try {
    const dateObj = new Date(date);
    
    if (isNaN(dateObj.getTime())) {
      return '-';
    }

    const options = {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      ...(includeTime && {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    };

    return dateObj.toLocaleDateString('pt-BR', options);
  } catch (error) {
    console.error('Erro ao formatar data:', error);
    return '-';
  }
};

export const formatNumber = (value, decimals = 2) => {
  if (typeof value !== 'number') return '-';
  
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
};

export const formatValue = (value) => {
  if (typeof value === "number") {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }
  return value;
};

export const calculateDifference = (valorCte, valorPagoCliente) => {
  return valorPagoCliente - valorCte;
};

export const getColorClass = (value) => {
  if (value < 0) return "text-red-500";
  if (value > 0) return "text-green-500";
  return "";
}; 