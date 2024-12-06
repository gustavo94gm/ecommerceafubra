import {
  useQuery,
  useMutation,
  useQueryClient,
  QueryClient,
} from "@tanstack/react-query";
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
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        cacheTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 2,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      },
    },
  });

  return useMutation({
    mutationFn: async ({
      ctes,
      valorTotalFatura,
      transportadoraId,
      numeroDaFatura,
      dataFatura,
      pdfFileId,
      pdfUrl,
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
          pdfFileId,
          pdfUrl,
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

export const useCtes = () => {
  return useQuery({
    queryKey: ["ctes"],
    queryFn: async () => {
      const response = await axios.get("/api/getCte");
      return response.data;
    },
    select: (data) => ({
      faturas: data,
      stats: calculateStats(data),
    }),
  });
};
