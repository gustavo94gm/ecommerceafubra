import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";

export default function VisualizarPdf({ faturaId }) {
  const [fatura, setFatura] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFatura = async () => {
      try {
        console.log('Buscando fatura:', faturaId);
        const response = await fetch(`/api/getFaturaById?id=${faturaId}`);
        const data = await response.json();
        console.log('Resposta da API:', data);
        
        if (response.ok) {
          setFatura(data);
        }
      } catch (error) {
        console.error("Erro ao buscar fatura:", error);
      } finally {
        setLoading(false);
      }
    };

    if (faturaId) {
      fetchFatura();
    }
  }, [faturaId]);

  if (loading) {
    return <Button variant="outline" disabled>Carregando...</Button>;
  }

  if (!fatura?.pdfUrl) {
    console.log('PDF URL não encontrada na fatura');
    return <Button variant="outline" disabled>PDF não disponível</Button>;
  }

  return (
    <Button
      variant="outline"
      onClick={() => window.open(fatura.pdfUrl, '_blank')}
      className="ml-2"
    >
      <FileText className="h-4 w-4 mr-2" />
      Visualizar PDF
    </Button>
  );
}