import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

export const useTransportadoras = () => {
  return useQuery({
    queryKey: ["transportadoras"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/getTransportadoras", {
          cache: "no-store",
          headers: {
            "Cache-Control": "no-cache",
          },
        });

        if (!response.ok) {
          throw new Error("Erro ao buscar transportadoras");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          console.error("Dados recebidos não são um array:", data);
          return [];
        }

        return data;
      } catch (error) {
        console.error("Erro ao buscar transportadoras:", error);
        throw error;
      }
    },
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    staleTime: 0,
    cacheTime: 0,
    retry: 3,
    retryDelay: 1000,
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
