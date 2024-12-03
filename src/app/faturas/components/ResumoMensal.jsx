import { 
  Collapsible, 
  CollapsibleContent, 
  CollapsibleTrigger 
} from "@/components/ui/collapsible";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
};

export function ResumoMensal({ faturas }) {
  const [isOpen, setIsOpen] = useState(false);

  const resumo = {
    totalFaturas: faturas.reduce((acc, fatura) => acc + parseFloat(fatura.valorTotalFatura), 0),
    totalPagoClientes: faturas.reduce(
      (acc, fatura) => acc + fatura.ctes.reduce(
        (cteAcc, cte) => cteAcc + parseFloat(cte.valorPagoCliente || 0), 
        0
      ), 
      0
    ),
    quantidadeFaturas: faturas.length,
    quantidadeCTEs: faturas.reduce((acc, fatura) => acc + fatura.ctes.length, 0),
    ctesPositivos: faturas.reduce((acc, fatura) => 
      acc + fatura.ctes.filter(cte => 
        parseFloat(cte.valorPagoCliente) > parseFloat(cte.valorCteTransportadora)
      ).length, 
      0
    ),
    ctesNegativos: faturas.reduce((acc, fatura) => 
      acc + fatura.ctes.filter(cte => 
        parseFloat(cte.valorPagoCliente) < parseFloat(cte.valorCteTransportadora)
      ).length, 
      0
    )
  };

  resumo.diferenca = resumo.totalPagoClientes - resumo.totalFaturas;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="mb-4">
      <CollapsibleTrigger className="w-full">
        <Card className="hover:bg-gray-50 transition-colors">
          <CardContent className="p-4 flex justify-between items-center">
            <div className="flex gap-4">
              <div className="text-sm text-gray-500">
                {resumo.quantidadeFaturas} faturas | {resumo.quantidadeCTEs} CTEs
              </div>
              <div className={`font-medium ${resumo.diferenca >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(resumo.diferenca)}
              </div>
            </div>
            {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </CardContent>
        </Card>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
          <Card>
            <CardContent className="p-4">
              <h3 className="font-medium mb-2">Resumo Geral</h3>
              <div className="space-y-1">
                <p className="text-sm text-gray-500">
                  Faturas: <span className="font-medium text-black">{resumo.quantidadeFaturas}</span>
                </p>
                <p className="text-sm text-gray-500">
                  CTEs: <span className="font-medium text-black">{resumo.quantidadeCTEs}</span>
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <h3 className="font-medium mb-2">Valores</h3>
              <div className="space-y-1">
                <p className="text-sm text-gray-500">
                  Total Faturas: <span className="font-medium">{formatCurrency(resumo.totalFaturas)}</span>
                </p>
                <p className="text-sm text-gray-500">
                  Valor total pago pelos clientes: <span className="font-medium">{formatCurrency(resumo.totalPagoClientes)}</span>
                </p>
                <p className="text-sm text-gray-500">
                  Diferença: <span className={`font-medium ${resumo.diferenca >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(resumo.diferenca)}
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <h3 className="font-medium mb-2">Análise CTEs</h3>
              <div className="space-y-1">
                <p className="text-sm text-gray-500">
                  Positivos: <span className="font-medium text-green-600">{resumo.ctesPositivos}</span>
                </p>
                <p className="text-sm text-gray-500">
                  Negativos: <span className="font-medium text-red-600">{resumo.ctesNegativos}</span>
                </p>
                <p className="text-sm text-gray-500">
                  Taxa de Lucro: <span className="font-medium">
                    {((resumo.ctesPositivos / resumo.quantidadeCTEs) * 100).toFixed(1)}%
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
} 