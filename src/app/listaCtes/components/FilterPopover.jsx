import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter } from "lucide-react";
import { getTransportadoraDisplayName } from "@/constants/transportadoras";
import { useTransportadoraFilter } from '@/app/hooks/useTransportadoraFilter';

const filterOptions = [
  { value: "all", label: "Todos" },
  { value: "zero", label: "Valor Cliente Zero" },
  { value: "negative", label: "Diferença Negativa" },
  { value: "positive", label: "Diferença Positiva" },
];

const sortOptions = [
  { value: "none", label: "Sem ordenação" },
  { value: "valorAsc", label: "Valor cliente (menor → maior)" },
  { value: "valorDesc", label: "Valor cliente (maior → menor)" },
  { value: "diffAsc", label: "Diferença (menor → maior)" },
  { value: "diffDesc", label: "Diferença (maior → menor)" },
];

const marketplaceOptions = [
  { value: "all", label: "Todos" },
  { value: "vtex", label: "VTEX" },
  { value: "shopee", label: "Shopee" },
  { value: "mercadolivre", label: "Mercado Livre" },
];

export function FilterPopover({
  filters,
  onFilterChange,
  onSortChange,
  onTransportadoraChange,
  onMarketplaceChange,
  onClearFilter,
  onClearAllFilters,
  transportadoras = [],
}) {
  const { normalizeTransportadoraName } = useTransportadoraFilter();

  const hasAnyFilter =
    filters.filter !== "all" ||
    filters.sortOrder !== "none" ||
    filters.selectedTransportadora !== "all" ||
    filters.marketplaceFilter !== "all";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="flex gap-2">
          <Filter className="h-4 w-4" />
          Filtros
          {hasAnyFilter && (
            <span className="ml-2 h-2 w-2 rounded-full bg-primary"></span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          {hasAnyFilter && (
            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearAllFilters}
                className="text-xs"
              >
                <X className="h-3 w-3 mr-1" />
                Limpar todos os filtros
              </Button>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h4 className="font-medium">Filtrar por</h4>
              {filters.filter !== "all" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onClearFilter("filter")}
                  className="h-6 px-2 text-xs"
                >
                  <X className="h-3 w-3 mr-1" />
                  Limpar
                </Button>
              )}
            </div>
            <Select value={filters.filter} onValueChange={onFilterChange}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um filtro" />
              </SelectTrigger>
              <SelectContent>
                {filterOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h4 className="font-medium">Ordenar por</h4>
              {filters.sortOrder !== "none" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onClearFilter("sortOrder")}
                  className="h-6 px-2 text-xs"
                >
                  <X className="h-3 w-3 mr-1" />
                  Limpar
                </Button>
              )}
            </div>
            <Select value={filters.sortOrder} onValueChange={onSortChange}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione a ordenação" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h4 className="font-medium">Transportadora</h4>
              {filters.selectedTransportadora !== "all" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onClearFilter("selectedTransportadora")}
                  className="h-6 px-2 text-xs"
                >
                  <X className="h-3 w-3 mr-1" />
                  Limpar
                </Button>
              )}
            </div>
            <Select
              value={filters.selectedTransportadora}
              onValueChange={onTransportadoraChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma transportadora" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                {transportadoras.map((t) => (
                  <SelectItem
                    key={t.id}
                    value={t.id.toString()}
                  >
                    {getTransportadoraDisplayName(t.nome)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h4 className="font-medium">Marketplace</h4>
              {filters.marketplaceFilter !== "all" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onClearFilter("marketplaceFilter")}
                  className="h-6 px-2 text-xs"
                >
                  <X className="h-3 w-3 mr-1" />
                  Limpar
                </Button>
              )}
            </div>
            <Select
              value={filters.marketplaceFilter}
              onValueChange={onMarketplaceChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um marketplace" />
              </SelectTrigger>
              <SelectContent>
                {marketplaceOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
