import { formatDate } from "@/utils/formatters";
import { getTransportadoraDisplayName } from "@/constants/transportadoras";

export function FaturaCard({ fatura, formatValue }) {
  return (
    <div className="border p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow bg-white">
      <div className="space-y-2">
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-semibold">
            Fatura: {fatura.numeroDaFatura}
          </h3>
          <span className="text-sm text-gray-500">
            {formatDate(fatura.dataFatura)}
          </span>
        </div>
        
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Transportadora</p>
            <p className="font-medium">
              {getTransportadoraDisplayName(fatura.transportadora.nome)}
            </p>
          </div>
          
          <div>
            <p className="text-gray-600">Valor Total</p>
            <p className="font-medium">{formatValue(fatura.valorTotalFatura)}</p>
          </div>
        </div>
      </div>
    </div>
  );
} 