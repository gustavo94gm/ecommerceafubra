import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'

export const useCtes = () => {
  return useQuery({
    queryKey: ['ctes'],
    queryFn: async () => {
      const { data } = await axios.get('/api/getCte')
      return data
    }
  })
}

export const useIntelipostData = (chave) => {
  return useQuery({
    queryKey: ['intelipost', chave],
    queryFn: async () => {
      const { data } = await axios.get(`/api/intelipost/getPedidoByChave?chave=${chave}`)
      return data
    },
    enabled: !!chave
  })
}

export const useCadastrarFatura = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ctes, valorTotalFatura, transportadoraId, numeroDaFatura, dataFatura}) => {
      const { data } = await axios.post('/api/postChave', {
        ctes,
        valorTotalFatura,
        transportadoraId,
        numeroDaFatura,
        dataFatura
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ctes'] })
    }
  })
}