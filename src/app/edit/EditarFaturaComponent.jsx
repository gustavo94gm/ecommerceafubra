"use client";
import { useState, useMemo, useCallback } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import axios from "axios";
import { SearchFatura } from "./components/SearchFatura";
import { FilterControls } from "./components/FilterControls";
import { StatsDisplay } from "./components/StatsDisplay";
import { EditableCell } from "./components/EditableCell";
import { useFilters } from "./hooks/useFilters";
import { toast } from "react-hot-toast";
import { useCteActions } from "./hooks/useCteActions";

export default function EditarFaturaComponent() {
  const [numeroFatura, setNumeroFatura] = useState("");
  const [ctes, setCtes] = useState([]);
  const [selectedCtes, setSelectedCtes] = useState([]);
  const [selectedTag, setSelectedTag] = useState("");
  const [loading, setLoading] = useState(false);

  const [valorFilter, setValorFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const getColorClass = useCallback((value) => {
    if (typeof value === "number") {
      return value < 0 ? "text-red-500" : "text-green-500";
    }
    return "";
  }, []);

  const calculateDifference = (cte) => {
    return cte.valorPagoCliente - cte.valorCteTransportadora;
  };

  const { filteredCtes, stats } = useFilters(ctes, valorFilter, sortOrder, searchTerm);
  const { handleUpdateCte, handleUpdateTags } = useCteActions(setCtes, setSelectedCtes, setSelectedTag);

  const buscarFatura = async () => {
    if (!numeroFatura) {
      toast.error("Digite o número da fatura");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        `/api/getFaturaByNumero?numero=${numeroFatura}`
      );
      setCtes(response.data.ctes);
      setSelectedCtes([]);
    } catch (error) {
      toast.error("Erro ao buscar fatura");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedCtes(filteredCtes.map((cte) => cte.id));
    } else {
      setSelectedCtes([]);
    }
  };

  const handleSelectCte = (cteId) => {
    setSelectedCtes((prev) => {
      if (prev.includes(cteId)) {
        return prev.filter((id) => id !== cteId);
      } else {
        return [...prev, cteId];
      }
    });
  };

  const formatValue = (value) => {
    if (typeof value === "number") {
      return value.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });
    }
    return value;
  };

  return (
    <div className="space-y-6">
      <SearchFatura
        numeroFatura={numeroFatura}
        setNumeroFatura={setNumeroFatura}
        onSearch={buscarFatura}
        loading={loading}
      />

      {ctes.length > 0 && (
        <div className="space-y-4">
          <FilterControls
            selectedTag={selectedTag}
            setSelectedTag={setSelectedTag}
            valorFilter={valorFilter}
            setValorFilter={setValorFilter}
            sortOrder={sortOrder}
            setSortOrder={setSortOrder}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            onUpdateTags={() => handleUpdateTags(selectedCtes, selectedTag)}
            selectedCount={selectedCtes.length}
            loading={loading}
          />

          <StatsDisplay stats={stats} formatValue={formatValue} />

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">
                  <Checkbox
                    checked={selectedCtes.length === filteredCtes.length}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead>Chave</TableHead>
                <TableHead>Valor CTE</TableHead>
                <TableHead>Valor Cliente</TableHead>
                <TableHead>Diferença</TableHead>
                <TableHead>Benefícios</TableHead>
                <TableHead>ID Pedido</TableHead>
                <TableHead>Tag Atual</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCtes.map((cte) => (
                <TableRow key={cte.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedCtes.includes(cte.id)}
                      onCheckedChange={() => handleSelectCte(cte.id)}
                    />
                  </TableCell>
                  <TableCell>{cte.chave}</TableCell>
                  <TableCell>{formatValue(cte.valorCteTransportadora)}</TableCell>
                  <TableCell>
                    <EditableCell
                      value={cte.valorPagoCliente}
                      onSave={(newValue) => handleUpdateCte(cte.id, { valorPagoCliente: Number(newValue) })}
                      type="number"
                      formatValue={formatValue}
                    />
                  </TableCell>
                  <TableCell className={getColorClass(calculateDifference(cte))}>
                    {formatValue(calculateDifference(cte))}
                  </TableCell>
                  <TableCell>{cte.descontos || "-"}</TableCell>
                  <TableCell>
                    <EditableCell
                      value={cte.idDoPedido}
                      onSave={(newValue) => handleUpdateCte(cte.id, { idDoPedido: newValue })}
                    />
                  </TableCell>
                  <TableCell>{cte.tags || "-"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
