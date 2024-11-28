import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

export const useTransportadoras = () => {
  return useQuery({
    queryKey: ["transportadora"],
    queryFn: async () => {
      const response = await fetch("/api/getTransportadoras");
      if (!response.ok) {
        throw new Error("Erro ao buscar transportadoras");
      }
      const data = await response.json();
      return data || [];
    },
    initialData: [],
  });
};

export const useCadastrarFatura = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      ctes,
      valorTotalFatura,
      transportadoraId,
      numeroDaFatura,
      dataFatura,
      pdfFatura,
    }) => {
      const response = await fetch("/api/cadastrarFatura", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ctes,
          valorTotalFatura,
          transportadoraId,
          numeroDaFatura,
          dataFatura,
          pdfFatura,
        }),
      });

      if (!response.ok) {
        throw new Error("Erro ao cadastrar fatura");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faturas"] });
    },
    initialData: [],
  });
};
