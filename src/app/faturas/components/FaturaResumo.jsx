import { getTransportadoraDisplayName } from "@/constants/transportadoras";
import { formatCurrency } from "@/utils/formatters";

export function FaturaResumo({ fatura }) {
  const totalPagoClientes = fatura.ctes.reduce(
    (acc, cte) => acc + (cte.valorPagoCliente || 0),
    0
  );

  const diferenca = totalPagoClientes - fatura.valorTotalFatura;

  const totalCtes = fatura.ctes.length;
  const ctesComDiferencaNegativa = fatura.ctes.filter(
    (cte) => (cte.valorPagoCliente || 0) - cte.valorCteTransportadora < 0
  ).length;
  const ctesComDiferencaPositiva = fatura.ctes.filter(
    (cte) => (cte.valorPagoCliente || 0) - cte.valorCteTransportadora > 0
  ).length;

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="space-y-2">
          <p className="text-gray-600">
            Transportadora:{" "}
            <span className="font-medium">
              {getTransportadoraDisplayName(fatura.transportadora.nome)}
            </span>
          </p>
          <p className="text-gray-600">
            Data:{" "}
            <span className="font-medium">
              {new Date(fatura.dataFatura).toLocaleDateString("pt-BR")}
            </span>
          </p>
        </div>

        <div className="space-y-2">
          <div>
            <p className="text-gray-600">Valor Total da Fatura</p>
            <p className="text-lg font-semibold">
              {formatCurrency(fatura.valorTotalFatura)}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Valor Total Pago pelos Clientes</p>
            <p className="text-lg font-semibold">
              {formatCurrency(totalPagoClientes)}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div>
            <p className="text-gray-600">Diferença</p>
            <p
              className={`text-lg font-semibold ${
                diferenca < 0
                  ? "text-red-500"
                  : diferenca > 0
                  ? "text-green-500"
                  : ""
              }`}
            >
              {formatCurrency(diferenca)}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Total de CT-es</p>
            <p className="text-lg font-semibold">{totalCtes}</p>
          </div>
          <div>
            <p className="text-gray-600">CT-es com Diferença Negativa</p>
            <p className="text-lg font-semibold">{ctesComDiferencaNegativa}</p>
          </div>
          <div>
            <p className="text-gray-600">CT-es com Diferença Positiva</p>
            <p className="text-lg font-semibold">{ctesComDiferencaPositiva}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
