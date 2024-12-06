export const TRANSPORTADORA_NAMES = {
  braspress: "Braspress",
  tw_transportes: "TW Transportes",
  rodonaves: "Rodonaves",
  total_express: "Total Express",
  bauer_express: "Bauer Express",
  farrapos: "Farrapos",
  jet_express: "J&T Express",
  carvalima_transportes: "Carvalima Transportes",
  pajucara: "Pajuçara",
  paulineres: "Paulineres",
  transporte_generoso: "Transporte Generoso",
  transito_brasil: "Transito Brasil",
};

export const getTransportadoraDisplayName = (nome) => {
  if (!nome) return '';
  const normalizedName = nome.toLowerCase().replace(/\s+/g, '_');
  return TRANSPORTADORA_NAMES[normalizedName] || nome;
};