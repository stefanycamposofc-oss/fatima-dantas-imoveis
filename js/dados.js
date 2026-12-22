// Configuração do Sanity
const SANITY_PROJETO = "0db5eilz";
const SANITY_DATASET = "production";

// Lista de imóveis (começa vazia e é preenchida pelo Sanity)
let imoveis = [];

// Busca os imóveis publicados no Sanity e guarda na lista "imoveis"
async function carregarImoveis() {
  const consulta = `*[_type == "imovel"] | order(_createdAt desc) {
    "id": _id,
    tipo, finalidade, cidade, bairro, preco,
    quartos, banheiros, vagas, area, descricao, destaque,
    "fotos": fotos[].asset->url,
    "foto": fotos[0].asset->url
  }`;

  const url = `https://${SANITY_PROJETO}.apicdn.sanity.io/v2025-01-01/data/query/${SANITY_DATASET}?query=${encodeURIComponent(consulta)}`;

  const resposta = await fetch(url);
  const dados = await resposta.json();
  imoveis = dados.result;
}

// Nomes bonitos para mostrar na tela
const nomesTipo = {
  casa: "Casa",
  apartamento: "Apartamento",
  lote: "Lote",
  comercial: "Sala comercial",
};

// Transforma 350000 em "R$ 350.000" (e coloca "/mês" se for aluguel)
function formatarPreco(imovel) {
  const valor = imovel.preco.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
  return imovel.finalidade === "aluguel" ? `${valor}/mês` : valor;
}
