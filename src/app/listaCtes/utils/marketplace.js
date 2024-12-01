export const detectMarketplace = (idDoPedido) => {
  if (!idDoPedido) return null;
  if (idDoPedido.endsWith('-01')) return 'vtex';
  if (/^(?=.*[0-9])(?=.*[a-zA-Z])/.test(idDoPedido)) return 'shopee';
  return 'mercadolivre';
}; 