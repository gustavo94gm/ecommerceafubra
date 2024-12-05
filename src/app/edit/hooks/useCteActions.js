import { useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export function useCteActions(setCtes, setSelectedCtes, setSelectedTag) {
  const handleUpdateCte = useCallback(async (cteId, updateData) => {
    const loadingToast = toast.loading('Atualizando...', {
      position: 'bottom-right',
    });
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
        toast.dismiss(loadingToast);
        toast.success('CTE atualizado com sucesso!', {
          duration: 2000,
          position: 'bottom-right',
          style: {
            background: '#10B981',
            color: '#fff',
            padding: '16px',
            borderRadius: '8px',
          },
        });
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Erro ao atualizar CTE', {
        duration: 2000,
        position: 'bottom-right',
      });
      console.error('Erro ao atualizar CTE:', error);
    }
  }, [setCtes]);

  const handleUpdateTags = useCallback(async (selectedCtes, tag) => {
    if (selectedCtes.length === 0) {
      toast.error('Selecione pelo menos um CTE');
      return;
    }

    const loadingToast = toast.loading('Atualizando tags...');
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
        
        toast.dismiss(loadingToast);
        toast.success('Tags atualizadas com sucesso!', {
          duration: 2000,
          position: 'bottom-right',
          style: {
            background: '#10B981',
            color: '#fff',
            padding: '16px',
            borderRadius: '8px',
          },
        });
      } else {
        throw new Error('Resposta inválida da API');
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Erro ao atualizar tags', {
        duration: 2000,
        position: 'bottom-right',
      });
      console.error('Erro ao atualizar tags:', error);
    }
  }, [setCtes, setSelectedCtes, setSelectedTag]);

  return {
    handleUpdateCte,
    handleUpdateTags
  };
}