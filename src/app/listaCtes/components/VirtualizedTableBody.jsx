import React, { memo } from "react";
import { TableBody, TableRow, TableCell } from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/utils/formatters";

const TableRowMemo = memo(function TableRowMemo({ item }) {
  const difference = item.valorPagoCliente - item.valorCteTransportadora;
  const colorClass = difference < 0 ? "text-red-500" : "text-green-500";

  return (
    <TableRow className="hover:bg-gray-50">
      <TableCell className="px-4 py-2">{item.chave}</TableCell>
      <TableCell>{formatCurrency(item.valorCteTransportadora)}</TableCell>
      <TableCell>{formatCurrency(item.valorPagoCliente)}</TableCell>
      <TableCell className={colorClass}>{formatCurrency(difference)}</TableCell>
      <TableCell>{item.transportadora}</TableCell>
      <TableCell>{item.idDoPedido}</TableCell>
      <TableCell>{item.descontos || "-"}</TableCell>
      <TableCell>{item.nCT}</TableCell>
      <TableCell>{item.UFEnv}</TableCell>
      <TableCell>{item.xMunIni}</TableCell>
      <TableCell>{item.UFFim}</TableCell>
      <TableCell>{item.xMunFim}</TableCell>
      <TableCell>{formatDate(item.dataDoPedido)}</TableCell>
    </TableRow>
  );
});

export function VirtualizedTableBody({ virtualizer, items }) {
  return (
    <TableBody>
      {virtualizer.getVirtualItems().map((virtualRow) => (
        <TableRowMemo
          key={items[virtualRow.index].id}
          item={items[virtualRow.index]}
        />
      ))}
    </TableBody>
  );
} 