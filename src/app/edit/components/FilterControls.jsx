import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { filters, sortOptions, tags } from "../constants";

export function FilterControls({ 
  selectedTag,
  setSelectedTag,
  valorFilter,
  setValorFilter,
  sortOrder,
  setSortOrder,
  searchTerm,
  setSearchTerm,
  onUpdateTags,
  selectedCount,
  loading
}) {
  return (
    <div className="flex gap-4 items-center flex-wrap">
      <Select value={selectedTag} onValueChange={setSelectedTag}>
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Selecione uma tag" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="NO_TAG">Remover tag</SelectItem>
          {tags.map((tag) => (
            <SelectItem key={tag.value} value={tag.value}>
              {tag.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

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

      <Select value={sortOrder || "none"} onValueChange={setSortOrder}>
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

      <Input
        placeholder="Buscar por ID do pedido"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="max-w-xs"
      />

      <Button
        onClick={onUpdateTags}
        disabled={loading || selectedCount === 0 || !selectedTag}
      >
        Atualizar Tags Selecionadas ({selectedCount})
      </Button>
    </div>
  );
}