"use client";
import React, { useState, useMemo, useCallback, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { TableHeader } from "./components/TableHeader";
import { VirtualizedTableBody } from "./components/VirtualizedTableBody";
import { FilterPopover } from "./components/FilterPopover";
import { TableWrapper } from "./components/TableWrapper";
import { TableSkeleton } from "./components/TableSkeleton";
import { TableError } from "./components/TableError";
import { useTransportadoras } from "@/app/hooks/api";
import { useTableFilters } from "./hooks/useTableFilters";
import { useTableCalculations } from "./hooks/useTableCalculations";
import { StatsDisplay } from "./components/StatsDisplay";
import { TablePagination } from "./components/TablePagination";
import { ItemsPerPageSelect } from "./components/ItemsPerPageSelect";

const ITEMS_PER_PAGE = 10;

const INITIAL_FILTERS = {
  filter: "all",
  sortOrder: "none",
  selectedTransportadora: "all",
  marketplaceFilter: "all",
  searchTerm: "",
  currentPage: 1,
  itemsPerPage: ITEMS_PER_PAGE,
};

export default function TransportadorasTable() {
  const queryClient = useQueryClient();
  const parentRef = useRef(null);
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const {
    data: faturas = [],
    error: faturasError,
    isLoading: faturasLoading,
  } = useQuery({
    queryKey: ["faturas"],
    queryFn: async () => {
      const response = await axios.get("/api/getCte");
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    cacheTime: 30 * 60 * 1000,
  });

  const {
    data: transportadoras = [],
    error: transportadorasError,
    isLoading: transportadorasLoading,
  } = useTransportadoras();

  const {
    handleFilterChange,
    handleSortChange,
    handleTransportadoraChange,
    handleMarketplaceChange,
  } = useTableFilters(setFilters, queryClient);

  const { filteredCtes, totals } = useTableCalculations(faturas, filters);

  const totalPages = Math.ceil(
    filteredCtes.length /
      (filters.itemsPerPage === "all"
        ? filteredCtes.length
        : Number(filters.itemsPerPage))
  );

  const currentItems = useMemo(() => {
    if (filters.itemsPerPage === "all") return filteredCtes;

    const itemsPerPage = Number(filters.itemsPerPage);
    return filteredCtes.slice(
      (filters.currentPage - 1) * itemsPerPage,
      filters.currentPage * itemsPerPage
    );
  }, [filteredCtes, filters.currentPage, filters.itemsPerPage]);

  const rowVirtualizer = useVirtualizer({
    count: currentItems.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 35,
    overscan: 5,
  });

  const handleClearFilter = (filterName) => {
    setFilters((prev) => ({
      ...prev,
      [filterName]: filterName === "sortOrder" ? "none" : "all",
    }));
  };

  const handleClearAllFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handlePageChange = useCallback((page) => {
    setFilters((prev) => ({ ...prev, currentPage: page }));
  }, []);

  const handleItemsPerPageChange = useCallback((value) => {
    setFilters((prev) => ({
      ...prev,
      itemsPerPage: value,
      currentPage: 1,
    }));
  }, []);

  if (faturasLoading || transportadorasLoading) {
    return <TableSkeleton />;
  }

  if (faturasError || transportadorasError) {
    return <TableError message="Erro ao carregar dados" />;
  }

  return (
    <div className="space-y-6 p-6">
      <StatsDisplay totals={totals} />

      <div className="flex gap-4 flex-wrap mb-4">
        <input
          type="text"
          placeholder="Buscar por ID do pedido..."
          className="px-3 py-2 border rounded-md"
          value={filters.searchTerm}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, searchTerm: e.target.value }))
          }
        />
        <FilterPopover
          filters={filters}
          onFilterChange={handleFilterChange}
          onSortChange={handleSortChange}
          onTransportadoraChange={handleTransportadoraChange}
          onMarketplaceChange={handleMarketplaceChange}
          onClearFilter={handleClearFilter}
          onClearAllFilters={handleClearAllFilters}
          transportadoras={transportadoras}
        />
      </div>

      <TableWrapper ref={parentRef}>
        <TableHeader />
        <VirtualizedTableBody
          virtualizer={rowVirtualizer}
          items={currentItems}
        />
      </TableWrapper>

      <div className="mt-4 flex justify-between items-center px-4">
        <ItemsPerPageSelect
          value={filters.itemsPerPage}
          onChange={handleItemsPerPageChange}
        />
        <TablePagination
          currentPage={filters.currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
}
