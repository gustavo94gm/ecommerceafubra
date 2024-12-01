import { Bar } from "react-chartjs-2";
import { Card } from "@/components/ui/card";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export function DashboardCharts({ faturaChartData, cteChartData, onBarClick }) {
  if (!faturaChartData?.labels || !cteChartData?.labels) {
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
  };

  return (
    <div className="flex flex-col gap-6 mt-6">
      <Card className="p-4">
        <h3 className="text-lg font-semibold mb-4">Valores por Fatura</h3>
        <div className="h-[400px]">
          <Bar data={faturaChartData} options={chartOptions} />
        </div>
      </Card>

      <Card className="p-4">
        <h3 className="text-lg font-semibold mb-4">Valores por CTe</h3>
        <div className="h-[400px]">
          <Bar 
            data={cteChartData} 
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