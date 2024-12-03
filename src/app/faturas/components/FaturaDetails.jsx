import {
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Table,
  TableHeader,
  TableRow,
  TableCell,
  TableBody,
} from "@/components/ui/table";
import { FaturaResumo } from "./FaturaResumo";
import Impressao from "../Impressao";
import { Button } from "@/components/ui/button";

export function FaturaDetails({
  fatura,
  cteDetails,
  formatValue,
  calculateDifference,
  getColorClass,
}) {
  return (
    <DialogContent className="w-[90%] h-[95%] overflow-auto">
      <DialogTitle>Detalhes da Fatura {fatura.numeroDaFatura}</DialogTitle>
      <div className="flex justify-end">
        <Button variant="imprimir">
          <Impressao faturaId={fatura.id} />
        </Button>
      </div>
      <DialogDescription>
        Informações detalhadas das CT-es da fatura.
      </DialogDescription>

      <FaturaResumo fatura={fatura} />

      <Table>
        <TableHeader className="bg-gray-50">
          <TableRow>
            <TableCell>Chave de acesso NF-e</TableCell>
            <TableCell>Valor CT-e</TableCell>
            <TableCell>Valor pago pelo cliente</TableCell>
            <TableCell>Diferença</TableCell>
            <TableCell>ID do pedido</TableCell>
            <TableCell>Número CT-e</TableCell>
            <TableCell>UF de Envio</TableCell>
            <TableCell>Município Inicial</TableCell>
            <TableCell>UF Final</TableCell>
            <TableCell>Município Final</TableCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cteDetails.map((cte) => (
            <TableRow key={cte.id}>
              <TableCell>{cte.chave}</TableCell>
              <TableCell>{formatValue(cte.valorCteTransportadora)}</TableCell>
              <TableCell>{formatValue(cte.valorPagoCliente)}</TableCell>
              <TableCell
                className={getColorClass(
                  calculateDifference(
                    cte.valorCteTransportadora,
                    cte.valorPagoCliente
                  )
                )}
              >
                {formatValue(
                  calculateDifference(
                    cte.valorCteTransportadora,
                    cte.valorPagoCliente
                  )
                )}
              </TableCell>
              <TableCell>{cte.idDoPedido}</TableCell>
              <TableCell>{cte.nCT}</TableCell>
              <TableCell>{cte.UFEnv}</TableCell>
              <TableCell>{cte.xMunIni}</TableCell>
              <TableCell>{cte.UFFim}</TableCell>
              <TableCell>{cte.xMunFim}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </DialogContent>
  );
}
