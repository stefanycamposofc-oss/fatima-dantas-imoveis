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
    quartos, banheiros, vagas, area, descricao, destaque, codigo,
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

// Monta o HTML de um card a partir de um imóvel
function criarCard(imovel) {
  const detalhes = [];
  if (imovel.quartos > 0) detalhes.push(plural(imovel.quartos, "quarto", "quartos"));
  detalhes.push(`${imovel.area} m²`);

  return `
    <article class="overflow-hidden rounded-3xl bg-white shadow-sm">
      <img src="${imovel.foto}" alt="${nomesTipo[imovel.tipo]} em ${imovel.bairro}" class="aspect-4/3 w-full bg-marinho/10 object-cover" />
      <div class="p-6">
        <p class="text-xs font-semibold tracking-widest text-terracota uppercase">${imovel.finalidade === "venda" ? "Venda" : "Aluguel"}</p>
        <h3 class="mt-2 font-serif text-xl text-marinho">${nomesTipo[imovel.tipo]} em ${imovel.bairro}</h3>
        <p class="text-sm text-grafite/70">${imovel.cidade}</p>
        <p class="mt-3 text-lg font-semibold text-terracota">${formatarPreco(imovel)}</p>
        <p class="mt-1 text-sm text-grafite/70">${detalhes.join(" · ")}</p>
        <a href="imovel.html?id=${imovel.id}" class="mt-4 inline-block text-sm font-semibold text-marinho underline underline-offset-4 hover:text-dourado">Ver detalhes</a>
      </div>
    </article>
  `;
}

// Escreve no singular ou plural: 1 quarto, 2 quartos
function plural(quantidade, singular, plural) {
  return `${quantidade} ${quantidade === 1 ? singular : plural}`;
}
