import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function SearchFatura({ numeroFatura, setNumeroFatura, onSearch, loading }) {
  return (
    <div className="flex gap-4">
      <Input
        placeholder="Número da fatura"
        value={numeroFatura}
        onChange={(e) => setNumeroFatura(e.target.value)}
        className="max-w-xs"
      />
      <Button onClick={onSearch} disabled={loading}>
        Buscar
      </Button>
    </div>
  );
} 