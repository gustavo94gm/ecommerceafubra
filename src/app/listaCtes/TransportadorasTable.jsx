"use client";
import React, { useState, useMemo, useCallback } from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableCell,
  TableBody,
} from "@/components/ui/table";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";
import SkeletonLoader from "./Skeleton";
import { calculateDifference, filterCtes, sortCtes } from "@/utils/filterUtils";
import { useTransportadoras, useCadastrarFatura } from "@/app/hooks/api";

const TransportadorasTable = () => {
  const { data: faturas = [], error, isLoading } = useCadastrarFatura();
  const {
    data: transportadoras = [],
    error: errorTransportadoras,
    isLoading: isLoadingTransportadoras,
  } = useTransportadoras();

  const [filter, setFilter] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [selectedTransportadora, setSelectedTransportadora] = useState(null);
  const [marketplaceFilter, setMarketplaceFilter] = useState(null);

  const getMarketplaceType = useCallback((orderId) => {
    if (!orderId) return "outros";
    if (
      orderId.includes("Dev") ||
      orderId.includes("Remessa") ||
      orderId.includes("Devolucao")
    )
      return "devolucao";
    if (orderId.endsWith("-01")) return "site";
    if (/^\d+$/.test(orderId)) return "mercadolivre";
    if (/^[a-zA-Z0-9]+$/.test(orderId)) return "shopee";
    return "outros";
  }, []);

  const formatValue = useCallback((value) => {
    if (typeof value === "number") {
      return value.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });
    }
    return value;
  }, []);

  const getColorClass = useCallback((value) => {
    if (typeof value === "number") {
      return value < 0 ? "text-red-500" : "text-green-500";
    }
    return "";
  }, []);

  const handleFilterChange = useCallback((newFilter) => {
    setFilter(newFilter);
  }, []);

  const handleSortOrderChange = useCallback((order) => {
    setSortOrder(order);
  }, []);

  const handleTransportadoraChange = useCallback((transportadora) => {
    setSelectedTransportadora(transportadora);
  }, []);

  const allCtes = useMemo(() => {
    if (!faturas?.length) return [];

    let ctes = [];
    faturas.forEach((fatura) => {
      if (fatura?.ctes) {
        fatura.ctes.forEach((cte) => {
          ctes.push({ ...cte, fatura });
        });
      }
    });

    if (selectedTransportadora) {
      ctes = ctes.filter(
        (cte) => cte.fatura?.transportadora?.nome === selectedTransportadora
      );
    }

    if (marketplaceFilter) {
      ctes = ctes.filter(
        (cte) => getMarketplaceType(cte.idDoPedido) === marketplaceFilter
      );
    }

    ctes = filterCtes(ctes, filter, calculateDifference);
    ctes = sortCtes(ctes, sortOrder, calculateDifference);

    return ctes;
  }, [
    faturas,
    filter,
    sortOrder,
    selectedTransportadora,
    marketplaceFilter,
    getMarketplaceType,
  ]);

  if (isLoading || isLoadingTransportadoras) return <SkeletonLoader />;
  if (error || errorTransportadoras) return <div>Erro ao carregar dados</div>;

  return (
    <div className="p-10">
      <Table className="min-w-full divide-y divide-gray-200">
        <TableHeader className="bg-gray-50">
          <TableRow>
            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Chave de acesso NF-e
            </TableCell>
            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Valor CTE
            </TableCell>
            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Valor pago pelo cliente
            </TableCell>
            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex flex-col">
              Diferença entre valores pagos
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost">
                    <Filter className="w-4 h-4 text-green-700" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent>
                  <div className="p-2 flex flex-col gap-1">
                    <Button
                      variant="outline"
                      onClick={() => handleFilterChange(null)}
                    >
                      Todos
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleFilterChange("positive")}
                    >
                      Positivos
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleFilterChange("negative")}
                    >
                      Negativos
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleSortOrderChange("asc")}
                    >
                      Menor para Maior
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleSortOrderChange("desc")}
                    >
                      Maior para Menor
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </TableCell>
            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Transportadora
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="">
                    <Filter className="w-4 h-4 text-green-700" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="h-[18rem] overflow-auto">
                  <div className="p-2 flex flex-col gap-1">
                    <Button
                      variant="outline"
                      onClick={() => handleTransportadoraChange(null)}
                    >
                      Todas
                    </Button>
                    {transportadoras.map((transportadora) => (
                      <Button
                        key={transportadora.value}
                        variant="outline"
                        onClick={() =>
                          handleTransportadoraChange(transportadora.value)
                        }
                      >
                        {transportadora.label}
                      </Button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </TableCell>
            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              ID do pedido
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <Filter className="w-4 h-4 text-green-700" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent>
                  <div className="p-2 flex flex-col gap-1">
                    <Button
                      variant="outline"
                      onClick={() => setMarketplaceFilter(null)}
                    >
                      Todos
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setMarketplaceFilter("site")}
                    >
                      Site
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setMarketplaceFilter("mercadolivre")}
                    >
                      Mercado Livre
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setMarketplaceFilter("shopee")}
                    >
                      Shopee
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </TableCell>
            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Benefícios
            </TableCell>
            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Número CT-e
            </TableCell>
            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              UF de Envio
            </TableCell>
            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Município de Início
            </TableCell>
            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              UF de Fim
            </TableCell>
            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Município de Fim
            </TableCell>
            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Data do Pedido
            </TableCell>
          </TableRow>
        </TableHeader>
        <TableBody className="bg-white divide-y divide-gray-200">
          {allCtes.map((cte) => (
            <TableRow key={cte.id}>
              <TableCell className="px-6 py-4 whitespace-nowrap">
                {cte.chave}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap">
                {formatValue(cte.valorCteTransportadora)}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap">
                {formatValue(cte.valorPagoCliente)}
              </TableCell>
              <TableCell
                className={`px-6 py-4 whitespace-nowrap ${getColorClass(
                  calculateDifference(
                    cte.valorCteTransportadora,
                    cte.valorPagoCliente
                  )
                )}`}
              >
                {formatValue(
                  calculateDifference(
                    cte.valorCteTransportadora,
                    cte.valorPagoCliente
                  )
                )}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap">
                {getTransportadoraLabel(cte.fatura.transportadora.nome)}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap">
                {cte.idDoPedido}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap">
                {cte.descontos || ""}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap">
                {cte.nCT}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap">
                {cte.UFEnv}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap">
                {cte.xMunIni}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap">
                {cte.UFFim}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap">
                {cte.xMunFim}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap">
                {new Date(cte.dataDoPedido).toLocaleDateString("pt-BR")}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default TransportadorasTable;
