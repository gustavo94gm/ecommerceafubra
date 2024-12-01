import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import {
  calculateTotaisPorMes,
  calculateTotaisPorTransportadora,
  calculateResumoPorPeriodo,
} from "../utils/calculations";

function processChartData(data, type) {
  if (!Array.isArray(data) || data.length === 0) {
    return {
      labels: [],
      datasets: [{
        label: "Sem dados",
        data: [],
        backgroundColor: "rgba(75, 192, 192, 0.6)",
      }]
    };
  }

  if (type === 'faturas') {
    return {
      labels: data.map(f => f.numeroDaFatura),
      datasets: [{
        label: "Valor Total da Fatura",
        data: data.map(f => parseFloat(f.valorTotalFatura)),
        backgroundColor: "rgba(75, 192, 192, 0.6)",
      }]
    };
  }

  if (type === 'ctes') {
    const ctes = data.flatMap(f => f.ctes || []);
    return {
      labels: ctes.map(cte => cte.idDoPedido),
      datasets: [
        {
          label: "Valor Pago Cliente",
          data: ctes.map(cte => parseFloat(cte.valorPagoCliente || 0)),
          backgroundColor: "rgba(153, 102, 255, 0.6)",
        },
        {
          label: "Valor Cobrado Transportadora",
          data: ctes.map(cte => parseFloat(cte.valorCteTransportadora || 0)),
          backgroundColor: "rgba(255, 159, 64, 0.6)",
        }
      ],
      idDoPedidoData: ctes.map(cte => cte.idDoPedido)
    };
  }
}

export function useDashboardData(filters) {
  return useQuery({
    queryKey: ["dashboard", filters],
    queryFn: async () => {
      const { data } = await axios.get("/api/getFaturasDashboard", {
        params: {
          transportadora: filters.selectedTransportadora === "all" ? undefined : filters.selectedTransportadora,
          startDate: filters.dateRange?.[0]?.toISOString(),
          endDate: filters.dateRange?.[1]?.toISOString(),
        },
      });
      return data || [];
    },
    select: (data) => {
      if (!Array.isArray(data)) return null;
      
      const chartData = {
        faturas: processChartData(data, 'faturas'),
        ctes: processChartData(data, 'ctes')
      };
      
      return {
        faturas: data,
        totaisPorMes: calculateTotaisPorMes(data),
        totaisPorTransportadora: calculateTotaisPorTransportadora(data),
        resumoPorPeriodo: calculateResumoPorPeriodo(data),
        chartData
      };
    },
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 30,
  });
}
