import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ClearButton } from "@/components/ui/clear-button";
import { getTransportadoraDisplayName } from "@/constants/transportadoras";
import { X } from "lucide-react";

export function FaturaFilters({
  selectedTransportadora,
  onTransportadoraChange,
  transportadoras,
  dateRange,
  onDateRangeChange,
  searchTerm,
  onSearchChange,
  valorFilter,
  onValorFilterChange,
  onClearAllFilters,
}) {
  const hasAnyFilter =
    selectedTransportadora !== "all" ||
    dateRange[0] !== null ||
    dateRange[1] !== null ||
    searchTerm !== "" ||
    valorFilter !== "all";

  const handleClearTransportadora = () => onTransportadoraChange("all");
  const handleClearDateRange = () => onDateRangeChange([null, null]);
  const handleClearSearch = () => onSearchChange("");
  const handleClearValorFilter = () => onValorFilterChange("all");

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">Filtros</h2>
        {hasAnyFilter && (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearAllFilters}
            className="text-sm"
          >
            <X className="h-4 w-4 mr-1" />
            Limpar todos os filtros
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-lg shadow-sm">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label>Transportadora</Label>
            {selectedTransportadora !== "all" && (
              <ClearButton
                onClick={handleClearTransportadora}
                label="Limpar filtro"
              />
            )}
          </div>
          <Select
            value={selectedTransportadora}
            onValueChange={onTransportadoraChange}
          >
            <SelectTrigger>
              <SelectValue placeholder="Todas as transportadoras" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as transportadoras</SelectItem>
              {transportadoras.map((transportadora) => (
                <SelectItem key={transportadora} value={transportadora}>
                  {getTransportadoraDisplayName(transportadora)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label>Período</Label>
            {(dateRange[0] || dateRange[1]) && (
              <ClearButton
                onClick={handleClearDateRange}
                label="Limpar filtro"
              />
            )}
          </div>
          <DateRangePicker
            dateRange={{
              from: dateRange[0] || null,
              to: dateRange[1] || null,
            }}
            onDateRangeChange={(range) => {
              onDateRangeChange([range?.from || null, range?.to || null]);
            }}
            className="w-full"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label>Número da fatura</Label>
            {searchTerm && (
              <ClearButton onClick={handleClearSearch} label="Limpar filtro" />
            )}
          </div>
          <Input
            placeholder="Digite o número da fatura"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label>Filtrar por valor</Label>
            {valorFilter !== "all" && (
              <ClearButton
                onClick={handleClearValorFilter}
                label="Limpar filtro"
              />
            )}
          </div>
          <Select value={valorFilter} onValueChange={onValorFilterChange}>
            <SelectTrigger>
              <SelectValue placeholder="Todos os valores" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os valores</SelectItem>
              <SelectItem value="positive">
                Lucro (Diferença positiva)
              </SelectItem>
              <SelectItem value="negative">
                Prejuízo (Diferença negativa)
              </SelectItem>
              <SelectItem value="zero">Sem diferença</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
