import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const itemsPerPageOptions = [
  { value: "10", label: "10 itens" },
  { value: "20", label: "20 itens" },
  { value: "50", label: "50 itens" },
  { value: "100", label: "100 itens" },
  { value: "all", label: "Todos" },
];

export function ItemsPerPageSelect({ value, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">Itens por página:</span>
      <Select value={String(value)} onValueChange={onChange}>
        <SelectTrigger className="w-[130px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {itemsPerPageOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
} 