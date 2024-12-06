"use client";
import { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { MonthGroup } from "./components/MonthGroup";
import { FaturaFilters } from "./components/FaturaFilters";
import {
  formatValue,
  calculateDifference,
  getColorClass,
} from "@/utils/formatters";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import XmlToPdf from "@/app/components/XmlToPdf";

const SkeletonLoader = dynamic(() => import("./Skeleton"), { ssr: false });

export default function FaturasResumo() {
  const [faturas, setFaturas] = useState([]);
  const [selectedFatura, setSelectedFatura] = useState(null);
  const [cteDetails, setCteDetails] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedTransportadora, setSelectedTransportadora] = useState("all");
  const [dateRange, setDateRange] = useState([null, null]);
  const [searchTerm, setSearchTerm] = useState("");
  const [valorFilter, setValorFilter] = useState("all");

  const clearAllFilters = useCallback(() => {
    setSelectedTransportadora("all");
    setDateRange([null, null]);
    setSearchTerm("");
    setValorFilter("all");
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const fetchFaturas = async () => {
      try {
        const response = await axios.get("/api/getCte", {
          signal: controller.signal,
        });
        setFaturas(response.data);
        setLoading(false);
      } catch (error) {
        if (!axios.isCancel(error)) {
          console.error("Erro ao carregar faturas:", error);
          toast.error("Erro ao carregar faturas");
        }
      }
    };
    fetchFaturas();
    return () => controller.abort();
  }, []);

  const handleFaturaClick = useCallback((fatura) => {
    setSelectedFatura(fatura);
    setCteDetails(fatura.ctes || []);
  }, []);

  const groupFaturasByMonth = useCallback((faturas) => {
    return faturas.reduce((acc, fatura) => {
      const date = new Date(fatura.dataFatura);
      const month = date.toLocaleString("default", { month: "long" });
      const year = date.getFullYear();
      const key = `${month} ${year}`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(fatura);
      return acc;
    }, {});
  }, []);

  const filteredFaturas = useMemo(() => {
    let filtered = [...faturas];

    if (selectedTransportadora && selectedTransportadora !== "all") {
      filtered = filtered.filter(
        (fatura) => fatura.transportadora.nome === selectedTransportadora
      );
    }

    if (dateRange[0] && dateRange[1]) {
      filtered = filtered.filter((fatura) => {
        const faturaDate = new Date(fatura.dataFatura);
        return faturaDate >= dateRange[0] && faturaDate <= dateRange[1];
      });
    }

    if (searchTerm) {
      filtered = filtered.filter((fatura) =>
        fatura.numeroDaFatura.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (valorFilter !== "all") {
      filtered = filtered.filter((fatura) => {
        const diferenca = fatura.ctes.reduce(
          (acc, cte) =>
            acc + (cte.valorPagoCliente - cte.valorCteTransportadora),
          0
        );

        switch (valorFilter) {
          case "positive":
            return diferenca > 0;
          case "negative":
            return diferenca < 0;
          case "zero":
            return diferenca === 0;
          default:
            return true;
        }
      });
    }

    return filtered;
  }, [faturas, selectedTransportadora, dateRange, searchTerm, valorFilter]);

  const transportadoras = useMemo(() => {
    const uniqueTransportadoras = new Set(
      faturas.map((fatura) => fatura.transportadora.nome)
    );
    return Array.from(uniqueTransportadoras);
  }, [faturas]);

  if (loading) return <SkeletonLoader />;

  return (
    <>
      <ToastContainer />
      <div className="flex flex-col gap-8 p-6">
        <title>Faturas</title>
        <div className="w-[10rem] ml-auto">
          <XmlToPdf />
        </div>
        <FaturaFilters
          selectedTransportadora={selectedTransportadora}
          onTransportadoraChange={setSelectedTransportadora}
          transportadoras={transportadoras}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          valorFilter={valorFilter}
          onValorFilterChange={setValorFilter}
          onClearAllFilters={clearAllFilters}
        />
        {Object.entries(groupFaturasByMonth(filteredFaturas)).map(
          ([monthYear, faturas]) => (
            <MonthGroup
              key={monthYear}
              monthYear={monthYear}
              faturas={faturas}
              selectedFatura={selectedFatura}
              cteDetails={cteDetails}
              handleFaturaClick={handleFaturaClick}
              formatValue={formatValue}
              calculateDifference={calculateDifference}
              getColorClass={getColorClass}
            />
          )
        )}
      </div>
    </>
  );
}
