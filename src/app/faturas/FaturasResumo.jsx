"use client";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import axios from "axios";
import {
  Dialog,
  DialogTrigger,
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
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Pencil } from "lucide-react";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer, Slide } from "react-toastify";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectItem,
  SelectContent,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import Impressao from "./Impressao";
import { getTransportadoraDisplayName } from "@/constants/transportadoras";
import { FileText } from "lucide-react";

const SkeletonLoader = dynamic(() => import("./Skeleton"), { ssr: false });

export default function FaturasResumo() {
  const [faturas, setFaturas] = useState([]);
  const [selectedFatura, setSelectedFatura] = useState(null);
  const [cteDetails, setCteDetails] = useState([]);
  const [formData, setFormData] = useState({
    valorPagoCliente: "",
    idDoPedido: "",
    tags: "",
  });
  const [cteId, setCteId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const fetchFaturas = async () => {
      try {
        const response = await axios.get("/api/getCte", {
          signal: controller.signal,
        });
        setFaturas(response.data);
        setLoading(false);
      } catch (error) {
        if (!axios.isCancel(error)) {
          console.error("Erro ao carregar faturas:", error);
        }
      }
    };
    fetchFaturas();
    return () => {
      controller.abort();
    };
  }, []);

  const ViewPDFButton = ({ pdfBase64 }) => {
    const handleViewPDF = () => {
      if (pdfBase64) {
        const byteCharacters = atob(pdfBase64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
      }
    };
  
    return pdfBase64 ? (
      <Button onClick={handleViewPDF} variant="outline" size="sm">
        <FileText className="w-4 h-4 mr-2" />
        Ver PDF
      </Button>
    ) : null;
  };

  const handleEditClick = useCallback((cte) => {
    setCteId(cte.id);
    setFormData({
      valorPagoCliente: cte.valorPagoCliente,
      idDoPedido: cte.idDoPedido,
      tags: cte.tags || "",
    });
  }, []);

  const handleFaturaClick = useCallback((cte) => {
    setSelectedFatura(cte);
    setFormData({
      valorPagoCliente: cte.valorPagoCliente,
      idDoPedido: cte.idDoPedido,
      tags: cte.tags || "",
    });
    setCteDetails(cte.ctes || []);
  }, []);

  const handleInputChange = useCallback((e) => {
    const { id, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [id]: value,
    }));
  }, []);

  const handleTagChange = useCallback((value) => {
    setFormData((prevData) => ({
      ...prevData,
      tags: value,
    }));
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      try {
        const { valorPagoCliente, idDoPedido, tags } = formData;
        const response = await axios.put(`/api/updateCte`, {
          id: cteId,
          valorPagoCliente: parseFloat(valorPagoCliente),
          idDoPedido: idDoPedido,
          tags,
        });
        if (response.status === 200) {
          toast.success("Valores do CT-e atualizados com sucesso", {
            position: "bottom-right",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: "colored",
            transition: Slide,
          });
          console.log("CT-e atualizado:", response.data);
          setFaturas((prevFaturas) =>
            prevFaturas.map((fatura) => {
              if (fatura.id === selectedFatura?.id) {
                return {
                  ...fatura,
                  ctes: fatura.ctes.map((cte) => {
                    if (cte.id === cteId) {
                      return {
                        ...cte,
                        valorPagoCliente: parseFloat(valorPagoCliente),
                        tags,
                      };
                    }
                    return cte;
                  }),
                };
              }
              return fatura;
            })
          );
        }
      } catch (error) {
        console.error("Erro ao atualizar CT-e no front:", error.message);
      }
    },
    [cteId, formData, selectedFatura?.id]
  );

  const formatValue = useCallback((value) => {
    if (typeof value === "number") {
      return value.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });
    }
    return value;
  }, []);

  const getTransportadoraLabel = useCallback((value) => {
    return getTransportadoraDisplayName(value);
  }, []);

  const getColorClass = useCallback((value) => {
    if (value < 0) {
      return "text-red-500";
    } else if (value > 0) {
      return "text-green-500";
    }
    return "";
  }, []);

  const calculateTotal = useCallback(
    (key) => {
      return cteDetails.reduce((total, cte) => {
        const value = cte[key];
        return total + (typeof value === "number" ? value : 0);
      }, 0);
    },
    [cteDetails]
  );

  const calculateDifference = useCallback((valorCte, valorPagoCliente) => {
    return (valorPagoCliente - valorCte).toFixed(2);
  }, []);

  const calculateTotalDifference = useCallback(() => {
    return cteDetails
      .reduce((total, cte) => {
        const difference = calculateDifference(
          cte.valorCteTransportadora,
          cte.valorPagoCliente
        );
        return total + parseFloat(difference);
      }, 0)
      .toFixed(2);
  }, [cteDetails, calculateDifference]);

  const groupFaturasByMonth = useCallback((faturas) => {
    return faturas.reduce((acc, fatura) => {
      const date = new Date(fatura.dataFatura);
      const month = date.toLocaleString("default", { month: "long" });
      const year = date.getFullYear();
      const key = `${month} ${year}`;
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(fatura);
      return acc;
    }, {});
  }, []);

  const sortedFaturas = useMemo(
    () =>
      [...faturas].sort(
        (a, b) => new Date(b.dataFatura) - new Date(a.dataFatura)
      ),
    [faturas]
  );
  const groupedFaturas = useMemo(
    () => groupFaturasByMonth(sortedFaturas),
    [sortedFaturas, groupFaturasByMonth]
  );

  if (loading) {
    return <SkeletonLoader />;
  }

  return (
    <>
      <ToastContainer />
      <div className="flex flex-col gap-4 p-10">
        <title>Faturas</title>
        {Object.keys(groupedFaturas).map((monthYear) => (
          <div key={monthYear}>
            <h2 className="text-xl font-bold mb-4">{monthYear}</h2>
            {groupedFaturas[monthYear].map((fatura) => (
              <div
                key={fatura.id}
                className="border p-4 rounded shadow mb-4 w-[65%]"
              >
                <div className="flex flex-col">
                  <p className="leading-7">
                    Fatura número: {fatura.numeroDaFatura}
                  </p>
                  <p className="leading-7">
                    Transportadora:{" "}
                    {getTransportadoraLabel(fatura.transportadora.nome)}
                  </p>
                  <p className="leading-7">
                    Valor total da fatura:{" "}
                    {formatValue(fatura.valorTotalFatura)}
                  </p>
                  <p className="leading-7">
                    Data da fatura:{" "}
                    {new Date(fatura.dataFatura).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <div className="flex mt-3">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button onClick={() => handleFaturaClick(fatura)}>
                        <p className="leading-7">Ver detalhes</p>
                      </Button>
                    </DialogTrigger>
                    {selectedFatura && selectedFatura.id === fatura.id && (
                      <DialogContent className="w-[90%] h-[95%] overflow-auto">
                        <DialogTitle>
                          Detalhes da Fatura {fatura.numeroDaFatura}
                        </DialogTitle>
                        <DialogDescription>
                          Informações detalhadas das CT-es da fatura.
                        </DialogDescription>
                        <Table>
                          <TableHeader className="bg-gray-50">
                            <TableRow>
                              <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Chave de acesso NF-e
                              </TableCell>
                              <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Valor CT-e
                              </TableCell>
                              <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Valor pago pelo cliente
                              </TableCell>
                              <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Diferença entre valores pagos
                              </TableCell>
                              <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                ID do pedido
                              </TableCell>
                              <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Editar
                              </TableCell>
                              <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Descontos
                              </TableCell>
                              <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Número CT-e
                              </TableCell>
                              <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                UF de Envio
                              </TableCell>
                              <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Município Inicial
                              </TableCell>
                              <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                UF Final
                              </TableCell>
                              <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Município Final
                              </TableCell>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {cteDetails.map((cte) => (
                              <TableRow key={cte.id}>
                                <TableCell className="px-6 py-4 whitespace-nowrap">
                                  {cte.chave}
                                </TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">
                                  {formatValue(cte.valorCteTransportadora)}
                                </TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">
                                  {formatValue(cte.valorPagoCliente)}
                                </TableCell>
                                <TableCell
                                  className={`px-6 py-4 whitespace-nowrap ${getColorClass(
                                    parseFloat(
                                      calculateDifference(
                                        cte.valorCteTransportadora,
                                        cte.valorPagoCliente
                                      )
                                    )
                                  )}`}
                                >
                                  {calculateDifference(
                                    cte.valorCteTransportadora,
                                    cte.valorPagoCliente
                                  )}
                                </TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">
                                  {cte.idDoPedido}
                                </TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <button
                                        onClick={() => handleEditClick(cte)}
                                        className="mt-2 text-blue-500 underline"
                                      >
                                        <Pencil className="text-green-700" />
                                      </button>
                                    </PopoverTrigger>
                                    {selectedFatura &&
                                      selectedFatura.id === fatura.id &&
                                      cteId === cte.id && (
                                        <PopoverContent className="p-4">
                                          <h4 className="text-lg font-semibold">
                                            Editar informações do Pedido
                                          </h4>
                                          <form
                                            onSubmit={handleSubmit}
                                            className="mt-3"
                                          >
                                            <div className="mb-4">
                                              <Label htmlFor="valorPagoCliente">
                                                Valor pago pelo cliente
                                              </Label>
                                              <Input
                                                id="valorPagoCliente"
                                                value={
                                                  formData.valorPagoCliente ||
                                                  ""
                                                }
                                                onChange={handleInputChange}
                                              />
                                            </div>
                                            <div className="mb-4">
                                              <Label htmlFor="idDoPedido">
                                                ID do pedido
                                              </Label>
                                              <Input
                                                id="idDoPedido"
                                                value={
                                                  formData.idDoPedido || ""
                                                }
                                                onChange={handleInputChange}
                                              />
                                            </div>
                                            <div className="mb-4">
                                              <Label htmlFor="tags">Tags</Label>
                                              <Select
                                                value={formData.tags || ""}
                                                onValueChange={handleTagChange}
                                              >
                                                <SelectTrigger className="w-full">
                                                  <SelectValue placeholder="Selecione uma tag" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  <SelectItem value="Frete Grátis">
                                                    Frete Grátis
                                                  </SelectItem>
                                                  <SelectItem value="Devolução">
                                                    Devolução
                                                  </SelectItem>
                                                  <SelectItem value="Remessa">
                                                    Remessa
                                                  </SelectItem>
                                                  <SelectItem value="Carta de Correção">
                                                    Carta de Correção
                                                  </SelectItem>
                                                </SelectContent>
                                              </Select>
                                            </div>
                                            <Button
                                              type="submit"
                                              className="btn btn-primary"
                                            >
                                              Salvar
                                            </Button>
                                          </form>
                                        </PopoverContent>
                                      )}
                                  </Popover>
                                </TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">
                                  {cte.descontos}
                                </TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">
                                  {cte.nCT}
                                </TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">
                                  {cte.UFEnv}
                                </TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">
                                  {cte.xMunIni}
                                </TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">
                                  {cte.UFFim}
                                </TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">
                                  {cte.xMunFim}
                                </TableCell>
                              </TableRow>
                            ))}
                            <TableRow className="font-bold">
                              <TableCell className="px-6 py-4 whitespace-nowrap">
                                Totais
                              </TableCell>
                              <TableCell className="px-6 py-4 whitespace-nowrap">
                                {formatValue(
                                  calculateTotal("valorCteTransportadora")
                                )}
                              </TableCell>
                              <TableCell className="px-6 py-4 whitespace-nowrap">
                                {formatValue(
                                  calculateTotal("valorPagoCliente")
                                )}
                              </TableCell>
                              <TableCell
                                className={`px-6 py-4 whitespace-nowrap ${getColorClass(
                                  parseFloat(calculateTotalDifference())
                                )}`}
                              >
                                {calculateTotalDifference()}
                              </TableCell>
                              <TableCell className="px-6 py-4 whitespace-nowrap"></TableCell>
                              <TableCell className="px-6 py-4 whitespace-nowrap"></TableCell>
                              <TableCell className="px-6 py-4 whitespace-nowrap"></TableCell>
                              <TableCell className="px-6 py-4 whitespace-nowrap"></TableCell>
                              <TableCell className="px-6 py-4 whitespace-nowrap"></TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </DialogContent>
                    )}
                  </Dialog>
                  <Button className="ml-auto">
                    <Impressao faturaId={fatura.id} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
