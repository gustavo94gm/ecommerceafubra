import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function TableError({ message }) {
  return (
    <Alert variant="destructive" className="mx-6 mt-6">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Erro</AlertTitle>
      <AlertDescription>
        {message || "Ocorreu um erro ao carregar os dados. Tente novamente mais tarde."}
      </AlertDescription>
    </Alert>
  );
} 