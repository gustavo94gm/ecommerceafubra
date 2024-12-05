import { Bar, Line } from "react-chartjs-2";
import { Card } from "@/components/ui/card";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { useMemo } from "react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

export function DashboardCharts({ 
  faturaChartData, 
  cteChartData, 
  onBarClick,
  selectedFaturas = [],
  selectedFatura = "all",
  allFaturas = []
}) {
  const filteredFaturaChartData = useMemo(() => {
    if (!faturaChartData?.labels || !cteChartData?.labels) {
      return null;
    }

    if (selectedFatura === "all") return faturaChartData;

    const selectedFaturaIndex = faturaChartData.labels.findIndex(
      label => label === allFaturas.find(f => f.id === selectedFatura)?.numeroDaFatura
    );

    if (selectedFaturaIndex === -1) return faturaChartData;

    return {
      labels: [faturaChartData.labels[selectedFaturaIndex]],
      datasets: faturaChartData.datasets.map(dataset => ({
        ...dataset,
        data: [dataset.data[selectedFaturaIndex]]
      }))
    };
  }, [faturaChartData, selectedFatura, allFaturas, cteChartData?.labels]);

  const filteredCteChartData = useMemo(() => {
    if (!faturaChartData?.labels || !cteChartData?.labels) {
      return null;
    }

    if (selectedFatura === "all") return cteChartData;

    const fatura = allFaturas.find(f => f.id === selectedFatura);
    if (!fatura) return cteChartData;

    const cteIds = fatura.ctes.map(cte => cte.idDoPedido);
    
    const filteredLabels = cteChartData.labels.filter((_, index) => 
      cteIds.includes(cteChartData.idDoPedidoData[index])
    );

    const filteredData = cteChartData.datasets.map(dataset => ({
      ...dataset,
      data: dataset.data.filter((_, index) => 
        cteIds.includes(cteChartData.idDoPedidoData[index])
      )
    }));

    const diferencaData = fatura.ctes.map(cte => {
      const diferenca = parseFloat(cte.valorPagoCliente) - parseFloat(cte.valorCteTransportadora);
      return diferenca.toFixed(2);
    });

    const diferencaDataset = {
      label: `Diferença - ${fatura.numeroDaFatura}`,
      data: diferencaData,
      type: 'bar',
      borderColor: diferencaData.some(d => parseFloat(d) < 0) ? 
        'rgba(255, 99, 132, 1)' : 'rgba(75, 192, 192, 1)',
      borderWidth: 2,
      fill: false,
      tension: 0.4,
    };

    return {
      labels: filteredLabels,
      datasets: [...filteredData, diferencaDataset],
      idDoPedidoData: cteChartData.idDoPedidoData.filter(id => 
        cteIds.includes(id)
      )
    };
  }, [cteChartData, selectedFatura, allFaturas, faturaChartData?.labels]);

  const selectedFaturasData = useMemo(() => {
    if (!faturaChartData?.labels || !cteChartData?.labels) {
      return null;
    }
    
    if (!selectedFaturas.length || !allFaturas.length) return null;

    const lastSelectedFaturaId = selectedFaturas[selectedFaturas.length - 1];
    const selectedFatura = allFaturas.find(f => f.id === lastSelectedFaturaId);
    if (!selectedFatura) return null;

    const cteIds = selectedFatura.ctes.map(cte => cte.idDoPedido);
    
    const filteredDatasets = cteChartData.datasets.map(dataset => ({
      ...dataset,
      data: dataset.data.filter((_, index) => 
        cteIds.includes(cteChartData.idDoPedidoData[index])
      )
    }));

    const diferencaData = selectedFatura.ctes.map(cte => {
      const diferenca = parseFloat(cte.valorPagoCliente) - parseFloat(cte.valorCteTransportadora);
      return diferenca.toFixed(2);
    });

    const diferencaDataset = {
      label: `Diferença - ${selectedFatura.numeroDaFatura}`,
      data: diferencaData,
      type: 'bar',
      backgroundColor: diferencaData.some(d => parseFloat(d) < 0) ? 
        'rgba(255, 99, 132, 0.5)' : 'rgba(59, 236, 156, 0.5)',
      borderColor: diferencaData.some(d => parseFloat(d) < 0) ? 
        'rgba(255, 99, 132, 1)' : 'rgba(59, 236, 156, 1)',
      borderWidth: 2,
      fill: true,
      tension: 0.4,
    };

    const filteredLabels = cteChartData.labels.filter((_, index) => 
      cteIds.includes(cteChartData.idDoPedidoData[index])
    );

    return {
      labels: filteredLabels,
      datasets: [...filteredDatasets, diferencaDataset],
      idDoPedidoData: cteChartData.idDoPedidoData.filter(id => 
        cteIds.includes(id)
      )
    };
  }, [selectedFaturas, allFaturas, cteChartData, faturaChartData?.labels]);

  if (!filteredFaturaChartData || !filteredCteChartData) {
    return null;
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
      tooltip: {
        bodyFont: { size: 16 },
        titleFont: { size: 18 },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          display: true,
        },
      },
    },
  };

  return (
    <div className="flex flex-col gap-6 mt-6">
      <Card className="p-4">
        <h3 className="text-lg font-semibold mb-4">Valores por Fatura</h3>
        <div className="h-[400px]">
          <Bar data={filteredFaturaChartData} options={chartOptions} />
        </div>
      </Card>

      <Card className="p-4">
        <h3 className="text-lg font-semibold mb-4">Valores por CTe e Diferenças</h3>
        <div className="h-[400px]">
          <Bar 
            data={selectedFaturas.length ? selectedFaturasData : filteredCteChartData} 
            options={{
              ...chartOptions,
              onClick: onBarClick,
            }} 
          />
        </div>
      </Card>
    </div>
  );
} 