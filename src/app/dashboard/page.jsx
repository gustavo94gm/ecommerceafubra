"use client";
import { useState, useMemo, useCallback } from "react";
import { DashboardFilters } from "./components/DashboardFilters";
import { DashboardCharts } from "./components/DashboardCharts";
import { useDashboardData } from "./hooks/useDashboardData";
import { useTransportadoras } from "@/app/hooks/api";
import { ResumoPorMes } from "./components/ResumoPorMes";
import { SkeletonLoader } from "./components/SkeletonLoader";
import "react-toastify/dist/ReactToastify.css";
import Sidebar from "@/components/Menu";
import { FaturaDetailedSummary } from "./components/FaturaDetailedSummary";
import { toast } from "react-hot-toast";
import { TransportadoraAnalytics } from "./components/TransportadoraAnalytics";
import { getTransportadoraDisplayName } from "@/constants/transportadoras";
import { ResumoPeriodo } from "./components/ResumoPeriodo";

export default function Dashboard() {
  const [filters, setFilters] = useState({
    selectedTransportadora: "all",
    dateRange: [null, null],
    selectedFatura: "all",
    selectedFaturas: [],
  });

  const { data: transportadoras = [] } = useTransportadoras();
  const { data, isLoading, error } = useDashboardData(filters);

  const handleBarClick = useCallback(
    (event, elements) => {
      if (elements?.length > 0) {
        const index = elements[0].index;
        const idDoPedido = data?.chartData?.ctes?.idDoPedidoData?.[index];
        if (idDoPedido) {
          navigator.clipboard.writeText(idDoPedido);
          toast.success(`ID do Pedido ${idDoPedido} copiado para a área de transferência!`, {
            duration: 2000,
            position: 'bottom-right',
            style: {
              background: '#10B981',
              color: '#fff',
              padding: '16px',
              borderRadius: '8px',
            },
          });
        }
      }
    },
    [data?.chartData?.ctes?.idDoPedidoData]
  );

  const handleClearFilters = () => {
    setFilters({
      selectedTransportadora: "all",
      dateRange: [null, null],
      selectedFatura: "all",
      selectedFaturas: [],
    });
  };

  const selectedFaturaDetails = useMemo(() => {
    if (!data?.faturas || !filters.selectedFatura) return null;
    return data.faturas.find((f) => f.id === filters.selectedFatura);
  }, [data?.faturas, filters.selectedFatura]);

  const handleFaturaChange = useCallback((value) => {
    setFilters((prev) => ({
      ...prev,
      selectedFatura: value,
    }));
  }, []);

  const handleDateRangeChange = useCallback((range) => {
    setFilters((prev) => ({
      ...prev,
      dateRange: [
        range[0] ? new Date(range[0]) : null,
        range[1] ? new Date(range[1]) : null,
      ],
    }));
  }, []);

  const handleFaturaSelect = (faturaId) => {
    setFilters(prev => ({
      ...prev,
      selectedFaturas: [faturaId]
    }));
  };

  if (isLoading) return <SkeletonLoader />;
  if (error) return <p className="text-red-500 p-4">{error.message}</p>;
  if (!data) return null;

  const {
    faturas = [],
    totaisPorMes = {},
    totaisPorTransportadora = {},
    resumoPorPeriodo = null,
    chartData = { faturas: null, ctes: null },
  } = data;

  const dateRange = filters.dateRange;

  return (
    <>
      <Sidebar />
      <div className="container mx-auto pt-16 pb-6 space-y-6">
        <div className="flex gap-4 justify-center">
          <DashboardFilters
            selectedTransportadora={filters.selectedTransportadora}
            onTransportadoraChange={(value) =>
              setFilters((prev) => ({
                ...prev,
                selectedTransportadora: value,
                selectedFatura: "all",
              }))
            }
            transportadoras={transportadoras}
            dateRange={filters.dateRange}
            onDateRangeChange={handleDateRangeChange}
            onClearFilters={handleClearFilters}
            faturas={data?.faturas || []}
            selectedFatura={filters.selectedFatura}
            onFaturaChange={handleFaturaChange}
          />

          {selectedFaturaDetails && (
            <FaturaDetailedSummary fatura={selectedFaturaDetails} />
          )}
        </div>
        <div className="flex flex-col gap-4">
          {filters.selectedTransportadora !== "all" && (
            <div className="mt-6">
              <h2 className="text-xl font-semibold mb-4">
                Análise da Transportadora{" "}
                {getTransportadoraDisplayName(filters.selectedTransportadora)}
              </h2>
              <TransportadoraAnalytics
                faturas={faturas.filter(
                  (f) =>
                    f.transportadora.nome === filters.selectedTransportadora
                )}
                selectedFaturas={filters.selectedFaturas}
                onFaturaSelect={handleFaturaSelect}
              />
            </div>
          )}
          <ResumoPorMes
            totaisPorMes={totaisPorMes}
            totaisPorTransportadora={totaisPorTransportadora}
            transportadorasList={transportadoras}
          />
          {dateRange[0] && dateRange[1] && (
            <div className="mt-6">
              <h2 className="text-xl font-semibold mb-4">
                Resumo do Período: {dateRange[0].toLocaleDateString()} -{" "}
                {dateRange[1].toLocaleDateString()}
              </h2>
              <ResumoPeriodo faturas={faturas} dateRange={dateRange} />
            </div>
          )}
        </div>
        <div className="space-y-6">
          <DashboardCharts
            faturaChartData={chartData?.faturas}
            cteChartData={chartData?.ctes}
            selectedFaturas={filters.selectedFaturas}
            selectedFatura={filters.selectedFatura}
            allFaturas={faturas}
            onBarClick={handleBarClick}
          />
        </div>
      </div>
    </>
  );
}
