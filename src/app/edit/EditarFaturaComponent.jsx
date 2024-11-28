"use client";
import React, { useState, useMemo, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "react-toastify";
import axios from "axios";

export default function EditarFaturaComponent() {
  const [numeroFatura, setNumeroFatura] = useState("");
  const [ctes, setCtes] = useState([]);
  const [selectedCtes, setSelectedCtes] = useState([]);
  const [selectedTag, setSelectedTag] = useState("");
  const [loading, setLoading] = useState(false);

  // Estados para filtros
  const [valorFilter, setValorFilter] = useState("all"); // all, zero, positive
  const [sortOrder, setSortOrder] = useState(null); // null, asc, desc
  const [searchTerm, setSearchTerm] = useState(""); // Para busca por ID do pedido

  const getColorClass = useCallback((value) => {
    if (typeof value === "number") {
      return value < 0 ? "text-red-500" : "text-green-500";
    }
    return "";
  }, []);

  // Tags disponíveis
  const tags = [
    { value: "Frete Grátis", label: "Frete Grátis" },
    { value: "Devolução", label: "Devolução" },
    { value: "Remessa", label: "Remessa" },
    { value: "Carta de Correção", label: "Carta de Correção" },
  ];

  // Filtros disponíveis
  const filters = [
    { value: "all", label: "Todos os valores" },
    { value: "zero", label: "Valor cliente = 0" },
    { value: "positive", label: "Valor cliente > 0" },
    { value: "negative", label: "Diferença negativa" },
    { value: "noTag", label: "Sem tag" },
  ];

  // Ordenações disponíveis
  const sortOptions = [
    { value: "valorAsc", label: "Valor Cliente (menor → maior)" },
    { value: "valorDesc", label: "Valor Cliente (maior → menor)" },
    { value: "diffAsc", label: "Diferença (menor → maior)" },
    { value: "diffDesc", label: "Diferença (maior → menor)" },
  ];

  // Calcula a diferença entre valores
  const calculateDifference = (cte) => {
    return cte.valorPagoCliente - cte.valorCteTransportadora;
  };

  // CTEs filtrados e ordenados
  const filteredCtes = useMemo(() => {
    let filtered = [...ctes];

    // Aplica filtro de valor
    switch (valorFilter) {
      case "zero":
        filtered = filtered.filter((cte) => cte.valorPagoCliente === 0);
        break;
      case "positive":
        filtered = filtered.filter((cte) => cte.valorPagoCliente > 0);
        break;
      case "negative":
        filtered = filtered.filter((cte) => calculateDifference(cte) < 0);
        break;
      case "noTag":
        filtered = filtered.filter((cte) => !cte.tags);
        break;
    }

    // Aplica busca por ID do pedido
    if (searchTerm) {
      filtered = filtered.filter((cte) =>
        cte.idDoPedido?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Aplica ordenação
    if (sortOrder) {
      filtered.sort((a, b) => {
        switch (sortOrder) {
          case "valorAsc":
            return a.valorPagoCliente - b.valorPagoCliente;
          case "valorDesc":
            return b.valorPagoCliente - a.valorPagoCliente;
          case "diffAsc":
            return calculateDifference(a) - calculateDifference(b);
          case "diffDesc":
            return calculateDifference(b) - calculateDifference(a);
          default:
            return 0;
        }
      });
    }

    return filtered;
  }, [ctes, valorFilter, sortOrder, searchTerm]);

  // Estatísticas dos CTEs filtrados
  const stats = useMemo(() => {
    const total = filteredCtes.length;
    const totalValorCliente = filteredCtes.reduce(
      (sum, cte) => sum + cte.valorPagoCliente,
      0
    );
    const totalValorCte = filteredCtes.reduce(
      (sum, cte) => sum + cte.valorCteTransportadora,
      0
    );
    const totalDiferenca = totalValorCliente - totalValorCte;

    return {
      total,
      totalValorCliente,
      totalValorCte,
      totalDiferenca,
    };
  }, [filteredCtes]);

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
      setSelectedCtes([]); // Limpa seleções anteriores
    } catch (error) {
      toast.error("Erro ao buscar fatura");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedCtes(ctes.map((cte) => cte.id));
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

  const atualizarTags = async () => {
    if (!selectedTag || selectedCtes.length === 0) {
      toast.error("Selecione uma tag e pelo menos um CTE");
      return;
    }

    setLoading(true);
    try {
      await axios.put("/api/atualizarTagsCtes", {
        cteIds: selectedCtes,
        tag: selectedTag,
      });

      // Atualiza a lista local
      setCtes((prevCtes) =>
        prevCtes.map((cte) => {
          if (selectedCtes.includes(cte.id)) {
            return { ...cte, tags: selectedTag };
          }
          return cte;
        })
      );

      toast.success("Tags atualizadas com sucesso!");
      setSelectedCtes([]); // Limpa seleções
      setSelectedTag(""); // Limpa tag selecionada
    } catch (error) {
      toast.error("Erro ao atualizar tags");
      console.error(error);
    } finally {
      setLoading(false);
    }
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
      <div className="flex gap-4">
        <Input
          placeholder="Número da fatura"
          value={numeroFatura}
          onChange={(e) => setNumeroFatura(e.target.value)}
          className="max-w-xs"
        />
        <Button onClick={buscarFatura} disabled={loading}>
          Buscar
        </Button>
      </div>

      {ctes.length > 0 && (
        <div className="space-y-4">
          {/* Filtros e Ações */}
          <div className="flex gap-4 items-center flex-wrap">
            {/* Select para Tags */}
            <Select value={selectedTag} onValueChange={setSelectedTag}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Selecione uma tag" />
              </SelectTrigger>
              <SelectContent>
                {tags.map((tag) => (
                  <SelectItem key={tag.value} value={tag.value}>
                    {tag.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Filtro de Valores */}
            <Select value={valorFilter} onValueChange={setValorFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filtrar por valor" />
              </SelectTrigger>
              <SelectContent>
                {filters.map((filter) => (
                  <SelectItem key={filter.value} value={filter.value}>
                    {filter.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Ordenação */}
            <Select value={sortOrder} onValueChange={setSortOrder}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Busca por ID do Pedido */}
            <Input
              placeholder="Buscar por ID do pedido"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-xs"
            />

            <Button
              onClick={atualizarTags}
              disabled={loading || selectedCtes.length === 0 || !selectedTag}
            >
              Atualizar Tags Selecionadas ({selectedCtes.length})
            </Button>
          </div>

          {/* Estatísticas */}
          <div className="bg-gray-100 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Resumo dos CTEs filtrados:</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600">Total de CTEs</p>
                <p className="font-semibold">{stats.total}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Valor Total Cliente</p>
                <p className="font-semibold">
                  {formatValue(stats.totalValorCliente)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Valor Total CTE</p>
                <p className="font-semibold">
                  {formatValue(stats.totalValorCte)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Diferença Total</p>
                <p
                  className={`font-semibold ${
                    stats.totalDiferenca < 0 ? "text-red-500" : "text-green-500"
                  }`}
                >
                  {formatValue(stats.totalDiferenca)}
                </p>
              </div>
            </div>
          </div>

          {/* Tabela */}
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
                  <TableCell>
                    {formatValue(cte.valorCteTransportadora)}
                  </TableCell>
                  <TableCell>{formatValue(cte.valorPagoCliente)}</TableCell>
                  <TableCell
                    className={getColorClass(calculateDifference(cte))}
                  >
                    {formatValue(calculateDifference(cte))}
                  </TableCell>
                  <TableCell>{cte.idDoPedido}</TableCell>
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
