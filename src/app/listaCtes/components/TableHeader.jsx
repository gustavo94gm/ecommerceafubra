import React from "react";
import { TableHead, TableRow, TableHeader as TableHeaderBase } from "@/components/ui/table";

const headers = [
  "Chave de acesso NF-e",
  "Valor CTE",
  "Valor pago pelo cliente",
  "Diferença",
  "Transportadora",
  "ID do pedido",
  "Benefícios",
  "Número CT-e",
  "UF de Envio",
  "Município Inicial",
  "UF Final",
  "Município Final",
  "Data do Pedido"
];

export function TableHeader() {
  return (
    <TableHeaderBase>
      <TableRow>
        {headers.map((header) => (
          <TableHead key={header} className="whitespace-nowrap px-4 py-2">
            {header}
          </TableHead>
        ))}
      </TableRow>
    </TableHeaderBase>
  );
} 