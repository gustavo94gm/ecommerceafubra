import { useCallback, useMemo, useState } from 'react';
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { getTransportadoraDisplayName } from "@/constants/transportadoras";

export function DashboardFilters({
  selectedTransportadora,
  onTransportadoraChange,
  transportadoras = [],
  dateRange,
  onDateRangeChange,
  onClearFilters,
  faturas = [],
  selectedFatura,
  onFaturaChange
}) {
  const [open, setOpen] = useState(false);
  const [openFatura, setOpenFatura] = useState(false);

  const hasFilters = 
    selectedTransportadora !== "all" || 
    selectedFatura !== "all" ||
    (dateRange?.[0] || dateRange?.[1]);

  const formattedTransportadoras = useMemo(() => {
    return Array.isArray(transportadoras) 
      ? transportadoras.map(t => ({
          value: t.nome,
          label: getTransportadoraDisplayName(t.nome)
        }))
      : [];
  }, [transportadoras]);

  const filteredFaturas = useMemo(() => {
    if (!Array.isArray(faturas) || selectedTransportadora === "all") return [];
    
    return faturas.filter(fatura => 
      fatura?.transportadora?.nome === selectedTransportadora
    );
  }, [faturas, selectedTransportadora]);

  const selectedFaturaInfo = useMemo(() => {
    if (selectedFatura === "all" || !Array.isArray(filteredFaturas)) return null;
    return filteredFaturas.find(f => f.id === selectedFatura);
  }, [filteredFaturas, selectedFatura]);

  return (
    <div className="space-y-4 p-4 rounded-lg shadow-sm w-1/2">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">Filtros do Dashboard</h2>
        {hasFilters && (
          <Button variant="outline" size="sm" onClick={onClearFilters}>
            Limpar filtros
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Transportadora</label>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className="w-full justify-between pl-2"
              >
                {selectedTransportadora !== "all"
                  ? getTransportadoraDisplayName(
                      transportadoras?.find(
                        (t) => t.nome === selectedTransportadora
                      )?.nome
                    )
                  : "Selecione uma transportadora"}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="p-0">
              <Command>
                <CommandInput placeholder="Pesquise uma transportadora" />
                <CommandList>
                  <CommandEmpty>Transportadora não encontrada</CommandEmpty>
                  <CommandGroup>
                    <CommandItem
                      value="all"
                      onSelect={() => {
                        onTransportadoraChange("all");
                        setOpen(false);
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          selectedTransportadora === "all" ? "opacity-100" : "opacity-0"
                        )}
                      />
                      Todas as transportadoras
                    </CommandItem>
                    {Array.isArray(transportadoras) && transportadoras.length > 0 ? (
                      transportadoras.map((t) => (
                        <CommandItem
                          key={t.nome}
                          value={t.nome}
                          onSelect={() => {
                            onTransportadoraChange(t.nome);
                            setOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              selectedTransportadora === t.nome ? "opacity-100" : "opacity-0"
                            )}
                          />
                          {getTransportadoraDisplayName(t.nome)}
                        </CommandItem>
                      ))
                    ) : (
                      <CommandItem>Nenhuma transportadora encontrada</CommandItem>
                    )}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        {selectedTransportadora !== "all" && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Fatura</label>
            <Popover open={openFatura} onOpenChange={setOpenFatura}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={openFatura}
                  className="w-full justify-between pl-2"
                >
                  {selectedFatura !== "all"
                    ? filteredFaturas.find(f => f.id === selectedFatura)?.numeroDaFatura || "Selecione uma fatura"
                    : "Selecione uma fatura"}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0">
                <Command>
                  <CommandInput placeholder="Pesquise uma fatura" />
                  <CommandList>
                    <CommandEmpty>Nenhuma fatura encontrada</CommandEmpty>
                    <CommandGroup>
                      <CommandItem
                        value="all"
                        onSelect={() => {
                          onFaturaChange("all");
                          setOpenFatura(false);
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            selectedFatura === "all" ? "opacity-100" : "opacity-0"
                          )}
                        />
                        Todas as faturas
                      </CommandItem>
                      {Array.isArray(filteredFaturas) && filteredFaturas.length > 0 ? (
                        filteredFaturas.map((fatura) => (
                          <CommandItem
                            key={fatura.id}
                            value={fatura.id}
                            onSelect={() => {
                              onFaturaChange(fatura.id);
                              setOpenFatura(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                selectedFatura === fatura.id ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {fatura.numeroDaFatura}
                          </CommandItem>
                        ))
                      ) : (
                        <CommandItem>Nenhuma fatura encontrada</CommandItem>
                      )}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium">Período</label>
          <DateRangePicker
            dateRange={{
              from: dateRange[0] || null,
              to: dateRange[1] || null,
            }}
            onDateRangeChange={(range) => {
              onDateRangeChange([range?.from || null, range?.to || null]);
            }}
          />
        </div>
      </div>
    </div>
  );
} 