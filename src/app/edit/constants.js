export const tags = [
  { value: "Frete Grátis", label: "Frete Grátis" },
  { value: "Devolução", label: "Devolução" },
  { value: "Remessa", label: "Remessa" },
  { value: "Carta de Correção", label: "Carta de Correção" },
];

export const filters = [
  { value: "all", label: "Todos os valores" },
  { value: "zero", label: "Valor cliente = 0" },
  { value: "positive", label: "Valor cliente > 0" },
  { value: "negative", label: "Diferença negativa" },
  { value: "noTag", label: "Sem tag" },
];

export const sortOptions = [
  { value: "valorAsc", label: "Valor Cliente (menor → maior)" },
  { value: "valorDesc", label: "Valor Cliente (maior → menor)" },
  { value: "diffAsc", label: "Diferença (menor → maior)" },
  { value: "diffDesc", label: "Diferença (maior → menor)" },
]; 