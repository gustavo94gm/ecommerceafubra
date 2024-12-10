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
import currency from "currency.js";

const BRL = (value) =>
  currency(value, {
    symbol: "R$",
    decimal: ",",
    separator: ".",
    precision: 2,
    fromCents: false,
  });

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

  const {
    data: transportadoras = [],
    isLoading: transportadorasLoading,
    error: transportadorasError,
  } = useTransportadoras();

  const cadastrarFaturaMutation = useCadastrarFatura();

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

  const handleValorFaturaChange = (e) => {
    let value = e.target.value;

    value = value.replace(/[^\d,]/g, "");

    value = value.replace(/(,.*?),(.*)/g, "$1$2");

    setValorTotalFatura(value);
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
      toast.info("Preencha todos os campos corretamente!");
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

      const fileName = `Fatura_${numeroDaFatura}_${selectedTransportadora.nome}.pdf`;

      const formData = new FormData();
      formData.append("file", pdfFile);
      formData.append("fileName", fileName);

      const uploadResponse = await fetch("/api/uploadPdf", {
        method: "POST",
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error("Falha ao fazer upload do PDF");
      }

      const { fileId, webViewLink } = await uploadResponse.json();

      const valorTotalFaturaNumerico = BRL(valorTotalFatura).value;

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
      const response = await cadastrarFaturaMutation.mutateAsync({
        ctes,
        valorTotalFatura: valorTotalFaturaNumerico,
        transportadoraId: selectedTransportadora.id,
        numeroDaFatura,
        dataFatura,
        pdfFileId: fileId,
        pdfUrl: webViewLink,
      });

      toast.update(loadingToast, {
        render: "Fatura cadastrada com sucesso!",
        type: "success",
        isLoading: false,
        autoClose: 5000,
      });
    } catch (error) {
      toast.update(loadingToast, {
        render: `Erro ao cadastrar fatura: ${error.message}`,
        type: "error",
        isLoading: false,
        autoClose: 5000,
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
                    <CommandInput
                      placeholder="Pesquise uma transportadora"
                      className="h-9"
                    />
                    <CommandList>
                      <CommandEmpty></CommandEmpty>
                      <CommandGroup>
                        {Array.isArray(transportadoras) &&
                        transportadoras.length > 0 ? (
                          transportadoras.map((t) => (
                            <CommandItem
                              key={t.id}
                              value={`${t.id}-${
                                t.nome
                              }-${getTransportadoraDisplayName(t.nome)}`}
                              onSelect={() => {
                                setValue(t.id.toString());
                                setOpen(false);
                              }}
                              className="cursor-pointer"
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
                          ))
                        ) : (
                          <CommandItem>
                            Nenhuma transportadora encontrada
                          </CommandItem>
                        )}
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
                placeholder="Valor Total da Fatura"
                value={valorTotalFatura}
                onChange={handleValorFaturaChange}
                className="w-full mb-3"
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
              <Label className="ml-2">Arquivo PDF da Fatura</Label>
              <Input
                type="file"
                className="mb-3"
                accept=".pdf"
                onChange={(e) => setPdfFile(e.target.files[0])}
              />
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
