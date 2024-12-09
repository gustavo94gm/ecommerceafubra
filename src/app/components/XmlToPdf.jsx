import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileUp } from "lucide-react";
import JSZip from "jszip";
import { jsPDF } from "jspdf";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

export default function XmlToPdf() {
  const [loading, setLoading] = useState(false);

  const drawCtePage = (pdf, data) => {
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, 210, 297, "F");

    pdf.rect(5, 5, 200, 25, "S");
    pdf.setFontSize(6);
    pdf.text(
      "DECLARO QUE RECEBI OS VOLUMES DESTE CONHECIMENTO EM PERFEITO ESTADO PELO QUE DOU POR CUMPRIDO O PRESENTE CONTRATO DE TRANSPORTE",
      7,
      10
    );

    pdf.rect(5, 12, 100, 18, "S");
    pdf.text("NOME:", 7, 17);
    pdf.text("RG:", 7, 25);
    pdf.rect(105, 12, 100, 18, "S");
    pdf.text("ASSINATURA / CARIMBO", 107, 17);

    pdf.rect(5, 32, 200, 15, "S");
    pdf.setFontSize(12);
    pdf.text("DACTE", 95, 38);
    pdf.setFontSize(8);
    pdf.text("Documento Auxiliar do Conhecimento", 70, 43);
    pdf.text("de Transporte Eletrônico", 85, 46);

    pdf.rect(5, 48, 140, 25, "S");
    pdf.setFontSize(8);
    pdf.text("REMETENTE", 7, 51);
    pdf.text(data.emitente || "", 7, 55);
    pdf.setFontSize(8);
    pdf.text(data.enderEmit?.xLgr || "", 7, 60);
    pdf.text(
      `${data.enderEmit?.xBairro || ""} - ${data.enderEmit?.xMun || ""} - ${
        data.enderEmit?.UF || ""
      }`,
      7,
      65
    );
    pdf.text(`CNPJ: ${data.cnpj || ""}`, 7, 70);

    pdf.rect(145, 48, 60, 25, "S");
    pdf.setFontSize(12);
    pdf.text("MODAL", 165, 55);
    pdf.setFontSize(10);
    pdf.text("Rodoviário", 165, 65);

    pdf.rect(5, 74, 200, 15, "S");
    pdf.setFontSize(8);
    pdf.text("MODELO", 7, 78);
    pdf.text("SÉRIE", 45, 78);
    pdf.text("NÚMERO", 80, 78);
    pdf.text("NÚMERO DE PROTOCOLO", 110, 78);
    pdf.text("DATA E HORA DE EMISSÃO", 160, 78);

    pdf.setFontSize(10);
    pdf.text("57", 7, 85);
    pdf.text(data.serie || "", 45, 85);
    pdf.text(data.numero || "", 80, 85);
    pdf.text(data.protocolo || "", 110, 85);
    pdf.text(
      data.dataEmissao ? new Date(data.dataEmissao).toLocaleString() : "",
      160,
      85
    );

    pdf.rect(5, 90, 200, 12, "S");
    pdf.setFontSize(8);
    pdf.text("NATUREZA DA OPERAÇÃO", 7, 94);
    pdf.setFontSize(10);
    pdf.text(data.natOp || "", 7, 100);

    pdf.rect(5, 103, 200, 15, "S");
    pdf.setFontSize(8);
    pdf.text("CHAVE DE ACESSO", 7, 107);
    pdf.setFontSize(10);
    pdf.text(data.chave || "", 7, 114);

    pdf.rect(5, 119, 200, 40, "S");
    pdf.setFontSize(8);
    pdf.text("COMPONENTES DO VALOR DA PRESTAÇÃO DE SERVIÇO", 7, 123);

    pdf.text("Nome", 7, 130);
    pdf.text("Valor", 50, 130);
    pdf.text("Nome", 80, 130);
    pdf.text("Valor", 120, 130);

    pdf.setFontSize(7);
    let y = 137;
    data.Comp?.forEach((comp, index) => {
      if (index % 2 === 0) {
        pdf.text(comp.xNome || "", 7, y);
        pdf.text(formatCurrency(comp.vComp) || "", 50, y);
      } else {
        pdf.text(comp.xNome || "", 80, y);
        pdf.text(formatCurrency(comp.vComp) || "", 120, y);
        y += 7;
      }
    });

    pdf.rect(150, 119, 55, 40, "S");
    pdf.setFontSize(8);
    pdf.text("VALOR TOTAL DO SERVIÇO", 152, 123);
    pdf.setFontSize(10);
    pdf.text(formatCurrency(data.vTPrest) || "", 152, 140);

    pdf.rect(5, 160, 200, 25, "S");
    pdf.setFontSize(8);
    pdf.text("DESTINATÁRIO", 7, 165);
    pdf.text(data.dest.nome || "", 7, 169);
    pdf.setFontSize(8);
    pdf.text(
      `${data.dest.endereco.logradouro || ""}, ${
        data.dest.endereco.numero || ""
      }`,
      7,
      173
    );
    pdf.text(
      `${data.dest.endereco.bairro || ""} - ${
        data.dest.endereco.municipio || ""
      } - ${data.dest.endereco.uf || ""}`,
      7,
      177
    );
    pdf.text(`CPF/CNPJ: ${data.dest.documento || ""}`, 7, 181);
  };

  const formatCurrency = (value) => {
    if (!value) return "R$ 0,00";
    return `R$ ${Number(value).toFixed(2).replace(".", ",")}`;
  };

  const handleFileUpload = async (event) => {
    setLoading(true);
    const file = event.target.files[0];

    if (!file) {
      toast.error("Nenhum arquivo selecionado");
      setLoading(false);
      return;
    }

    try {
      console.log("Arquivo selecionado:", file.name);
      const zip = new JSZip();

      console.log("Carregando arquivo ZIP...");
      const zipContents = await zip.loadAsync(file);
      const xmlFiles = [];

      console.log("Procurando arquivos XML...");
      for (const [filename, fileData] of Object.entries(zipContents.files)) {
        if (filename.endsWith(".xml")) {
          console.log("XML encontrado:", filename);
          const content = await fileData.async("text");
          xmlFiles.push({ name: filename, content });
        }
      }

      if (xmlFiles.length === 0) {
        toast.error("Nenhum arquivo XML encontrado no ZIP");
        return;
      }

      console.log(`Encontrados ${xmlFiles.length} arquivos XML`);
      const pdf = new jsPDF();

      xmlFiles.forEach((xmlFile, index) => {
        if (index > 0) pdf.addPage();

        console.log(
          `Processando XML ${index + 1}/${xmlFiles.length}: ${xmlFile.name}`
        );
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlFile.content, "text/xml");

        const data = {
          numero:
            xmlDoc.querySelector("nCT")?.textContent ||
            xmlDoc.querySelector("nCTe")?.textContent,
          serie: xmlDoc.querySelector("serie")?.textContent,
          chave:
            xmlDoc.querySelector("chCTe")?.textContent ||
            xmlDoc.querySelector("chave")?.textContent,
          emitente: xmlDoc.querySelector("emit xNome")?.textContent,
          cnpj: xmlDoc.querySelector("emit CNPJ")?.textContent,
          dataEmissao: xmlDoc.querySelector("dhEmi")?.textContent,
          natOp: xmlDoc.querySelector("natOp")?.textContent,
          enderEmit: {
            xLgr: xmlDoc.querySelector("enderEmit xLgr")?.textContent,
            nro: xmlDoc.querySelector("enderEmit nro")?.textContent,
            xBairro: xmlDoc.querySelector("enderEmit xBairro")?.textContent,
            xMun: xmlDoc.querySelector("enderEmit xMun")?.textContent,
            UF: xmlDoc.querySelector("enderEmit UF")?.textContent,
            CEP: xmlDoc.querySelector("enderEmit CEP")?.textContent,
            fone: xmlDoc.querySelector("enderEmit fone")?.textContent,
          },
          vTPrest: xmlDoc.querySelector("vTPrest")?.textContent,
          Comp: Array.from(xmlDoc.querySelectorAll("Comp")).map((comp) => ({
            xNome: comp.querySelector("xNome")?.textContent,
            vComp: comp.querySelector("vComp")?.textContent,
          })),
          protocolo: xmlDoc.querySelector("nProt")?.textContent,
          rem: {
            nome: xmlDoc.querySelector("rem xNome")?.textContent,
            documento:
              xmlDoc.querySelector("rem CNPJ")?.textContent ||
              xmlDoc.querySelector("rem CPF")?.textContent,
            ie: xmlDoc.querySelector("rem IE")?.textContent,
            fone: xmlDoc.querySelector("rem fone")?.textContent,
            endereco: {
              logradouro: xmlDoc.querySelector("enderReme xLgr")?.textContent,
              numero: xmlDoc.querySelector("enderReme nro")?.textContent,
              complemento: xmlDoc.querySelector("enderReme xCpl")?.textContent,
              bairro: xmlDoc.querySelector("enderReme xBairro")?.textContent,
              municipio: xmlDoc.querySelector("enderReme xMun")?.textContent,
              uf: xmlDoc.querySelector("enderReme UF")?.textContent,
              cep: xmlDoc
                .querySelector("enderReme CEP")
                ?.textContent?.replace(/^(\d{5})(\d{3})$/, "$1-$2"),
            },
          },
          dest: {
            nome: xmlDoc.querySelector("dest xNome")?.textContent,
            documento:
              xmlDoc.querySelector("dest CNPJ")?.textContent ||
              xmlDoc.querySelector("dest CPF")?.textContent,
            ie: xmlDoc.querySelector("dest IE")?.textContent,
            fone: xmlDoc.querySelector("dest fone")?.textContent,
            endereco: {
              logradouro: xmlDoc.querySelector("enderDest xLgr")?.textContent,
              numero: xmlDoc.querySelector("enderDest nro")?.textContent,
              complemento: xmlDoc.querySelector("enderDest xCpl")?.textContent,
              bairro: xmlDoc.querySelector("enderDest xBairro")?.textContent,
              municipio: xmlDoc.querySelector("enderDest xMun")?.textContent,
              uf: xmlDoc.querySelector("enderDest UF")?.textContent,
              cep: xmlDoc
                .querySelector("enderDest CEP")
                ?.textContent?.replace(/^(\d{5})(\d{3})$/, "$1-$2"),
            },
          },
          infCarga: {
            vCarga: parseFloat(
              xmlDoc.querySelector("vCarga")?.textContent || "0"
            ).toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            }),
            proPred: xmlDoc.querySelector("proPred")?.textContent,
            qCarga: xmlDoc.querySelector("qCarga")?.textContent,
          },
          ICMS: {
            vBC: parseFloat(
              xmlDoc.querySelector("vBC")?.textContent || "0"
            ).toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            }),
            pICMS: xmlDoc.querySelector("pICMS")?.textContent + "%",
            vICMS: parseFloat(
              xmlDoc.querySelector("vICMS")?.textContent || "0"
            ).toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            }),
          },
        };

        console.log("Dados extraídos:", data);
        drawCtePage(pdf, data);
      });

      console.log("Gerando PDF...");
      const pdfBlob = pdf.output("blob");
      const pdfUrl = URL.createObjectURL(pdfBlob);

      console.log("Abrindo PDF em nova aba...");
      window.open(pdfUrl, "_blank");

      toast.success(`${xmlFiles.length} CTe(s) convertido(s) para PDF`);

      setTimeout(() => {
        URL.revokeObjectURL(pdfUrl);
      }, 100);
    } catch (error) {
      console.error("Erro ao processar arquivos:", error);
      toast.error("Erro ao processar arquivos: " + error.message);
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  };

  return (
    <div className="w-full">
      <Input
        id="xmlUpload"
        type="file"
        accept=".zip"
        onChange={handleFileUpload}
        className="hidden w-full"
      />
      <Button
        variant="outline"
        className="w-full flex items-center justify-center gap-2"
        disabled={loading}
        onClick={() => document.getElementById("xmlUpload").click()}
      >
        <FileUp className="h-4 w-4" />
        {loading ? "Processando..." : "Gerar DACTE"}
        <input
          id="xmlUpload"
          type="file"
          accept=".zip"
          onChange={handleFileUpload}
          className="hidden"
        />
      </Button>
    </div>
  );
}
