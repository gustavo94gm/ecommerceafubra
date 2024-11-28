import React, { useState } from "react";
import JSZip from "jszip";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown, CalendarIcon, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast, ToastContainer, Slide } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Calendar } from "@/components/ui/calendar";
import { useTransportadoras, useCadastrarFatura } from "@/app/hooks/api";
import { getTransportadoraDisplayName } from "@/constants/transportadoras";
import axios from "axios";

export default function Transport() {
  const [files, setFiles] = useState([]);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [numeroDaFatura, setNumeroDaFatura] = useState("");
  const [valorTotalFatura, setValorTotalFatura] = useState("");
  const [loading, setLoading] = useState(false);
  const [dataFatura, setDataFatura] = useState(new Date());
  const [date, setDate] = React.useState(null);
  const [openPopover, setOpenPopover] = useState(false);
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [originalFileSize, setOriginalFileSize] = useState(null);

  const {
    data: transportadoras,
    isLoading: transportadorasLoading,
    error: transportadorasError,
  } = useTransportadoras();

  const cadastrarFaturaMutation = useCadastrarFatura();

  const optimizePDF = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setPdfLoading(true);

    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const response = await fetch("/api/compressPDF", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Falha na compressão do PDF");
      }

      const result = await response.json();

      const compressedBytes = Buffer.from(result.compressedPDF, "base64");
      const compressedFile = new File([compressedBytes], file.name, {
        type: "application/pdf",
      });

      const originalSize = file.size / 1024 / 1024;
      const finalSize = compressedFile.size / 1024 / 1024;
      const compressionRate = result.compressionRate;

      if (finalSize >= originalSize) {
        toast.warning("Não foi possível comprimir mais o arquivo");
        setPdfFile(file);
        setOriginalFileSize(file.size);
        return;
      }

      toast.success(
        `PDF comprimido com sucesso! Redução de ${compressionRate}%`
      );
      setPdfFile(compressedFile);
      setOriginalFileSize(file.size);
    } catch (error) {
      console.error("Erro ao otimizar PDF:", error);
      toast.error("Erro ao comprimir PDF. Por favor, tente novamente.");
    } finally {
      setPdfLoading(false);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (file && file.name.endsWith(".zip")) {
      const zip = new JSZip();
      const zipContent = await zip.loadAsync(file);
      const extractedFiles = [];
      zipContent.forEach(async (relativePath, zipEntry) => {
        if (zipEntry.name.endsWith(".xml")) {
          const content = await zipEntry.async("text");
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(content, "application/xml");
          const chave =
            xmlDoc.getElementsByTagName("chave")[0]?.textContent ||
            xmlDoc.getElementsByTagName("chCTe")[0]?.textContent;
          const valorCteTransportadora = parseFloat(
            xmlDoc.getElementsByTagName("vRec")[0].textContent
          );
          const nCT = xmlDoc.getElementsByTagName("nCT")[0].textContent;
          const UFEnv = xmlDoc.getElementsByTagName("UFEnv")[0].textContent;
          const xMunIni = xmlDoc.getElementsByTagName("xMunIni")[0].textContent;
          const UFFim = xmlDoc.getElementsByTagName("UFFim")[0].textContent;
          const dataDeEmissao =
            xmlDoc.getElementsByTagName("dhEmi")[0].textContent;
          const transportadora =
            xmlDoc.getElementsByTagName("xNome")[0].textContent;
          const cnpjEmitente =
            xmlDoc.getElementsByTagName("CNPJ")[0].textContent;
          const valorIcms = parseFloat(
            xmlDoc.getElementsByTagName("vICMS")[0]?.textContent
          );
          const xMunFim = xmlDoc.getElementsByTagName("xMunFim")[0].textContent;
          extractedFiles.push({
            name: zipEntry.name,
            content,
            chave,
            valorCteTransportadora,
            nCT,
            UFEnv,
            xMunIni,
            UFFim,
            xMunFim,
            dataDeEmissao,
            transportadora,
            cnpjEmitente,
            valorIcms,
          });
        }
      });
      setFiles(extractedFiles);
    } else {
      toast.error("Por favor, selecione um arquivo .zip");
    }
  };

  const fetchIntelipostData = async (chave) => {
    try {
      const response = await axios.get(
        `/api/intelipost/getPedidoByChave?chave=${chave}`
      );
      const { sales_order_number: idDoPedido } = response.data;

      if (idDoPedido) {
        if (idDoPedido.endsWith("-01")) {
          return await fetchVtexOrder(idDoPedido);
        } else {
          return await fetchAnyMarketOrder(idDoPedido);
        }
      } else {
        throw new Error("ID do pedido não encontrado na Intelipost.");
      }
    } catch (error) {
      console.error(
        `Erro ao buscar dados da Intelipost para a chave ${chave}:`,
        error.message
      );
      return {
        valorPagoCliente: "Erro ao buscar",
        idDoPedido: "Erro ao buscar",
      };
    }
  };

  const fetchAnyMarketOrder = async (idDoPedido) => {
    try {
      const response = await axios.get(
        `/api/anymarket/getOrdersById?marketplaceId=${idDoPedido}`
      );
      const { freight, createdAt } = response.data;
      return {
        valorPagoCliente: freight,
        idDoPedido: idDoPedido,
        freight,
        dataDoPedido: createdAt,
      };
    } catch (error) {
      console.error(
        `Erro ao buscar dados da AnyMarket para o pedido ${idDoPedido}:`,
        error.message
      );
      return {
        valorPagoCliente: "Erro ao buscar",
        idDoPedido: "Erro ao buscar",
        freight: null,
        dataDoPedido: "Erro ao buscar",
      };
    }
  };

  const fetchVtexOrder = async (idDoPedido) => {
    try {
      const response = await axios.get(
        `/api/vtex/getPedido?orderId=${idDoPedido}`
      );
      const { freightValue, orderId, creationDate, ratesAndBenefitsData } =
        response.data;
      const descontos = ratesAndBenefitsData.rateAndBenefitsIdentifiers
        .map((identifier) => identifier.name)
        .join(", ");

      return {
        valorPagoCliente: freightValue || 0,
        idDoPedido: orderId || "Devolucao",
        freight: freightValue || 0,
        dataDoPedido: creationDate || null,
        descontos: descontos,
      };
    } catch (error) {
      console.error(
        `Erro ao buscar dados da VTEX para o pedido ${idDoPedido}:`,
        error.message
      );
      return {
        valorPagoCliente: 0,
        idDoPedido: "Devolucao",
        freight: 0,
        dataDoPedido: null,
        descontos: null,
      };
    }
  };

  const handleSubmit = async () => {
    if (
      !value ||
      !numeroDaFatura ||
      !valorTotalFatura ||
      files.length === 0 ||
      !dataFatura ||
      !pdfFile
    ) {
      toast.info(
        "Preencha todos os campos corretamente e anexe o PDF da fatura!"
      );
      return;
    }

    const loadingToast = toast("Cadastrando fatura...", { isLoading: true });

    try {
      const selectedTransportadora = transportadoras?.find(
        (t) => t.id.toString() === value
      );
      if (!selectedTransportadora) {
        toast.error("Transportadora não encontrada!");
        return;
      }

      let pdfBase64 = null;
      if (pdfFile) {
        const buffer = await pdfFile.arrayBuffer();
        pdfBase64 = Buffer.from(buffer).toString("base64");
      }

      const valorTotalFaturaNumerico = parseFloat(
        valorTotalFatura.replace(",", ".")
      );

      const ctes = await Promise.all(
        files.map(async (file) => {
          const {
            chave,
            valorCteTransportadora,
            nCT,
            UFEnv,
            xMunIni,
            UFFim,
            xMunFim,
            dataDeEmissao,
            transportadora,
            cnpjEmitente,
            valorIcms,
          } = file;
          const { valorPagoCliente, idDoPedido, dataDoPedido, descontos } =
            await fetchIntelipostData(chave);
          return {
            chave,
            valorCteTransportadora,
            valorPagoCliente,
            idDoPedido,
            dataDoPedido,
            nCT,
            UFEnv,
            xMunIni,
            dataDeEmissao,
            transportadora,
            cnpjEmitente,
            valorIcms,
            UFFim,
            xMunFim,
            descontos,
          };
        })
      );

      await cadastrarFaturaMutation.mutateAsync({
        ctes,
        valorTotalFatura: valorTotalFaturaNumerico,
        transportadoraId: selectedTransportadora.id,
        numeroDaFatura,
        dataFatura,
        pdfFatura: pdfBase64,
      });

      toast.update(loadingToast, {
        render: "Fatura cadastrada com sucesso!",
        type: "success",
        isLoading: false,
        autoClose: 5000,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    } catch (error) {
      toast.update(loadingToast, {
        render: `Erro ao cadastrar fatura: ${error.message}`,
        type: "error",
        isLoading: false,
        autoClose: 5000,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    }
  };

  return (
    <div className="flex flex-col justify-center items-center">
      <ToastContainer />
      <Dialog>
        <DialogTrigger asChild>
          <Button>Cadastrar Fatura</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Cadastro Fatura Transportadora</DialogTitle>
            <DialogDescription>
              Para cadastrar uma fatura de transportadora, selecione o arquivo
              com os dados de transporte e preencha os campos abaixo.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="items-center gap-4 mb-1">
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between pl-2"
                    disabled={transportadorasLoading}
                  >
                    {transportadorasLoading
                      ? "Carregando transportadoras..."
                      : value
                      ? getTransportadoraDisplayName(
                          transportadoras?.find(
                            (t) => t.id.toString() === value
                          )?.nome
                        )
                      : "Selecione a transportadora"}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0">
                  <Command>
                    <CommandInput placeholder="Pesquise uma transportadora" />
                    <CommandList>
                      <CommandEmpty>Transportadora não encontrada</CommandEmpty>
                      <CommandGroup>
                        {transportadoras?.map((t) => (
                          <CommandItem
                            key={t.id}
                            value={t.id.toString()}
                            onSelect={(currentValue) => {
                              setValue(currentValue);
                              setOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                value === t.id.toString()
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            {getTransportadoraDisplayName(t.nome)}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <Label className="ml-2">Número da fatura</Label>
              <Input
                type="text"
                placeholder="Número da fatura"
                className="mb-3"
                value={numeroDaFatura}
                onChange={(e) => setNumeroDaFatura(e.target.value)}
              />
              <Label className="ml-2">Data da fatura</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left mb-3",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? (
                      format(date, "PPP", { locale: ptBR })
                    ) : (
                      <span>Selecione a data</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    value={date}
                    onChange={(e) => setDate(e)}
                    selected={dataFatura}
                    onSelect={(selectedDate) => {
                      setDataFatura(selectedDate);
                      setDate(selectedDate);
                      setOpenPopover(false);
                    }}
                    locale={ptBR}
                  />
                </PopoverContent>
              </Popover>
              <Label className="ml-2">Valor total da fatura</Label>
              <Input
                type="text"
                placeholder="Valor total da fatura"
                className="mb-6"
                value={valorTotalFatura}
                onChange={(e) => setValorTotalFatura(e.target.value)}
              />
              <Label className="ml-2">
                Arquivo .zip contendo os arquivos XML
              </Label>
              <Input
                type="file"
                className="mb-6"
                accept=".zip"
                multiple={false}
                onChange={handleFileChange}
              />
              <Label className="ml-2">PDF da Fatura</Label>
              <Input
                type="file"
                accept=".pdf"
                onChange={optimizePDF}
                disabled={pdfLoading}
                className="mb-6"
              />
              {pdfLoading && (
                <p className="text-sm text-muted-foreground mt-1">
                  Otimizando PDF...
                </p>
              )}
              {pdfFile && (
                <div className="text-sm ml-2">
                  <p
                    className={`${
                      pdfFile.size === originalFileSize
                        ? "text-yellow-600"
                        : "text-green-600"
                    }`}
                  >
                    {pdfFile.size === originalFileSize
                      ? "Não foi possível otimizar mais o PDF"
                      : "PDF otimizado com sucesso!"}
                  </p>
                  <p>Tamanho: {(pdfFile.size / 1024 / 1024).toFixed(2)}MB</p>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="submit"
              onClick={handleSubmit}
              disabled={loading || cadastrarFaturaMutation.isPending}
            >
              {cadastrarFaturaMutation.isPending ? (
                "Salvando..."
              ) : (
                <>
                  <Save size={25} className="mr-2" />
                  Salvar
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
