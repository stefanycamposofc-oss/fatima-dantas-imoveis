// Lista de imóveis de exemplo.
// Depois vai ser substituído pelos imóveis no sanity.

const imoveis = [
  {
    id: 1,
    tipo: "casa",
    finalidade: "venda",
    cidade: "Valparaíso de Goiás",
    bairro: "Jardim Céu Azul",
    preco: 350000,
    quartos: 3,
    area: 120,
    foto: "img/imovel1.jpg",
    fotos: ["img/imovel1.jpg", "img/imovel2.jpg", "img/imovel3.jpg"],
    banheiros: 2,
    vagas: 2,
    descricao:
      "Casa térrea em rua tranquila, com sala ampla, cozinha integrada, suíte e quintal com área gourmet. Próxima a escolas, mercados e ponto de ônibus.",
  },
  {
    id: 2,
    tipo: "apartamento",
    finalidade: "venda",
    cidade: "Cidade Ocidental",
    bairro: "Jardim ABC",
    preco: 480000,
    quartos: 2,
    area: 65,
    foto: "img/imovel2.jpg",
  },
  {
    id: 3,
    tipo: "lote",
    finalidade: "venda",
    cidade: "Águas Llindas de Goiás",
    bairro: "Jardim Brasília",
    preco: 220000,
    quartos: 0,
    area: 450,
    foto: "img/imovel3.jpg",
  },
  {
    id: 4,
    tipo: "apartamento",
    finalidade: "aluguel",
    cidade: "Santa Maria",
    bairro: "Santa Maria Norte",
    preco: 1800,
    quartos: 2,
    area: 58,
    foto: "img/imovel1.jpg",
  },
  {
    id: 5,
    tipo: "casa",
    finalidade: "aluguel",
    cidade: "Valparaíso de Goiás",
    bairro: "Parque Esplanada",
    preco: 1500,
    quartos: 2,
    area: 90,
    foto: "img/imovel2.jpg",
  },
  {
    id: 6,
    tipo: "comercial",
    finalidade: "aluguel",
    cidade: "Santa Maria",
    bairro: "Santa Maria Sul",
    preco: 3500,
    quartos: 0,
    area: 40,
    foto: "img/imovel3.jpg",
  },
];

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
