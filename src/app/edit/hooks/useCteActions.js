import { useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

export function useCteActions(setCtes, setSelectedCtes, setSelectedTag) {
  const handleUpdateCte = useCallback(async (cteId, updateData) => {
    try {
      const response = await axios.put('/api/updateCte', {
        id: cteId,
        ...updateData
      });

      if (response.status === 200) {
        setCtes(prevCtes => 
          prevCtes.map(cte => 
            cte.id === cteId ? { ...cte, ...response.data } : cte
          )
        );
        toast.success('CTE atualizado com sucesso');
      }
    } catch (error) {
      console.error('Erro ao atualizar CTE:', error);
      toast.error('Erro ao atualizar CTE');
    }
  }, [setCtes]);

  const handleUpdateTags = useCallback(async (selectedCtes, tag) => {
    if (selectedCtes.length === 0) {
      toast.error('Selecione pelo menos um CTE');
      return;
    }

    try {
      const response = await axios.put('/api/atualizarTagsCtes', {
        cteIds: selectedCtes,
        tag: tag === 'NO_TAG' ? null : tag
      });

      if (response.status === 200 && Array.isArray(response.data)) {
        setCtes(prevCtes => 
          prevCtes.map(cte => {
            const updatedCte = response.data.find(updated => updated.id === cte.id);
            return updatedCte || cte;
          })
        );
        
        setSelectedCtes([]);
        setSelectedTag('');
        toast.success('Tags atualizadas com sucesso');
      } else {
        throw new Error('Resposta inválida da API');
      }
    } catch (error) {
      console.error('Erro ao atualizar tags:', error);
      toast.error('Erro ao atualizar tags');
    }
}, [setCtes, setSelectedCtes, setSelectedTag]);

  return {
    handleUpdateCte,
    handleUpdateTags
  };
}