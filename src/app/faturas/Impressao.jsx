import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function Impressao({ faturaId }) {
  const [ctes, setCtes] = useState([]);
  const [showTable, setShowTable] = useState(false);

  const fetchCtes = async () => {
    try {
      const response = await fetch(`/api/getCtesByFaturaId?faturaId=${faturaId}`);
      const data = await response.json();
      if (response.ok) {
        setCtes(data);
        return true;
      } else {
        console.error("Erro ao buscar CT-es:", data.error);
        return false;
      }
    } catch (error) {
      console.error("Erro ao buscar CT-es:", error);
      return false;
    }
  };

  const handlePrintClick = async () => {
    const success = await fetchCtes();
    if (success) {
      handlePrint();
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Data inválida";
    const options = { year: "numeric", month: "2-digit", day: "2-digit" };
    return new Date(dateString).toLocaleDateString("pt-BR", options);
  };

  const formatNumber = (number) => {
    return number ? number.toFixed(2).replace(".", ",") : "";
  };

  const calculateTotals = () => {
    const totalIcms = ctes
      .reduce((sum, cte) => sum + cte.valorIcms, 0)
      .toFixed(2);
    const totalReceber = ctes
      .reduce((sum, cte) => sum + cte.valorCteTransportadora, 0)
      .toFixed(2);
    const totalPis = ctes
      .reduce((sum, cte) => sum + (cte.valorCteTransportadora - cte.valorIcms - (cte.valorCteTransportadora - cte.valorIcms) * 0.9835), 0)
      .toFixed(2);
    const totalCofins = ctes
      .reduce((sum, cte) => sum + (cte.valorCteTransportadora - cte.valorIcms - (cte.valorCteTransportadora - cte.valorIcms) * 0.924), 0)
      .toFixed(2);
    const totalCtes = ctes.length;
    return { totalIcms, totalReceber, totalPis, totalCofins, totalCtes };
  };

  const handlePrint = () => {
    setShowTable(true);
    setTimeout(() => {
      const printContent = document.getElementById("printableTable").innerHTML;
      const iframe = document.createElement("iframe");
      iframe.style.position = "absolute";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "none";
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow.document;
      doc.open();
      doc.write(`
                <html>
                    <head>
                        <style>
                            @media print {
                                @page {
                                    margin: 0;
                                }
                                body {
                                    margin: 1cm;
                                }
                                header, footer, nav, aside {
                                    display: none;
                                }
                                table {
                                    width: 100%;
                                    font-size: 11px;
                                    border-collapse: collapse;
                                }
                                th, td {
                                    border: 1.5px solid black;
                                    padding: 3px;
                                    text-align: left;
                                }
                                tr {
                                    border: 1.5px solid black;
                                }
                                thead, tfoot {
                                    display: table-row-group;
                                }
                                tbody tr {
                                    page-break-inside: avoid;
                                }
                                tbody tr:first-of-type {
                                    margin-top: 10rem;
                                }
                            }
                        </style>
                    </head>
                    <body>${printContent}</body>
                </html>
            `);
      doc.close();

      iframe.contentWindow.focus();
      iframe.contentWindow.print();

      document.body.removeChild(iframe);
      setShowTable(false);
    }, 0);
  };

  const { totalIcms, totalReceber, totalCtes, totalPis, totalCofins } = calculateTotals();

  return (
    <>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="imprimir">
            <Printer className="h-4 w-4 mr-2" />
            Imprimir Fatura
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Você realmente quer fazer a impressão para envio ao financeiro?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Essa ação gera uma impressão com os dados da fatura para envio ao
              financeiro, você ainda pode cancelar isso mesmo depois de
              continuar. Gere isso somente se for preciso fazer o envio dos
              documentos que acompanham a fatura.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handlePrintClick}>
              Imprimir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {showTable && (
        <div id="printableTable" style={{ display: "none" }}>
          <table>
            <thead>
              <tr>
                <th>Data de Emissão</th>
                <th>Transportadora</th>
                <th>CNPJ</th>
                <th>UF de Envio</th>
                <th>UF de Fim</th>
                <th>PIS</th>
                <th>COFINS</th>
                <th>Valor ICMS</th>
                <th>Valor Final a Receber</th>
                <th>Número CT-e</th>
              </tr>
            </thead>
            <tbody>
              {ctes.map((cte) => (
                <tr key={cte.id}>
                  <td>{formatDate(cte.dataDeEmissao)}</td>
                  <td style={{ fontSize: `9px` }}>{cte.transportadora}</td>
                  <td>{cte.cnpjEmitente}</td>
                  <td>{cte.UFEnv}</td>
                  <td>{cte.UFFim}</td>
                  <td>
                    {formatNumber(
                      cte.valorCteTransportadora -
                        cte.valorIcms -
                        (cte.valorCteTransportadora - cte.valorIcms) * 0.9835
                    )}
                  </td>
                  <td>
                    {formatNumber(
                      cte.valorCteTransportadora -
                        cte.valorIcms -
                        (cte.valorCteTransportadora - cte.valorIcms) * 0.924
                    )}
                  </td>
                  <td>{formatNumber(cte.valorIcms)}</td>
                  <td>{formatNumber(cte.valorCteTransportadora)}</td>
                  <td>{cte.nCT}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="5"></td>
                <td>{formatNumber(parseFloat(totalPis))}</td>
                <td>{formatNumber(parseFloat(totalCofins))}</td>
                <td>{formatNumber(parseFloat(totalIcms))}</td>
                <td>{formatNumber(parseFloat(totalReceber))}</td>
                <td>{totalCtes}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      <style jsx global>{`
        @media print {
          @page {
            margin: 0;
          }
          body {
            margin: 1cm;
          }
          header,
          footer,
          nav,
          aside {
            display: none;
          }
        }
      `}</style>
    </>
  );
}
