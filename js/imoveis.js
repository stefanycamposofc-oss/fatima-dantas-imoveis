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

// Monta o HTML de um card a partir de um imóvel
function criarCard(imovel) {
  const detalhes = [];
  if (imovel.quartos > 0) detalhes.push(`${imovel.quartos} quartos`);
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

// Pega os elementos da página pelo id
const lista = document.querySelector("#lista-imoveis");
const contador = document.querySelector("#contador");
const vazio = document.querySelector("#vazio");

// Mostra uma lista de imóveis na tela
function mostrarImoveis(listaDeImoveis) {
  lista.innerHTML = listaDeImoveis.map(criarCard).join("");

  const total = listaDeImoveis.length;
  contador.textContent = total === 1 ? "1 imóvel encontrado" : `${total} imóveis encontrados`;
  vazio.classList.toggle("hidden", total > 0);
}

mostrarImoveis(imoveis);

// Preenche o filtro de cidades com as cidades dos imóveis (sem repetir)
const filtros = document.querySelector("#filtros");

function preencherCidades() {
  const cidades = [...new Set(imoveis.map((imovel) => imovel.cidade))].sort();

  cidades.forEach((cidade) => {
    const opcao = document.createElement("option");
    opcao.value = cidade;
    opcao.textContent = cidade;
    filtros.cidade.append(opcao);
  });
}

preencherCidades();

// Faixas de preço para cada finalidade
const faixasPreco = {
  venda: [200000, 300000, 500000, 800000, 1000000],
  aluguel: [1000, 1500, 2000, 3000, 5000],
};

// Troca as opções do filtro de preço conforme "Comprar" ou "Alugar"
function atualizarPrecos() {
  const finalidade = filtros.finalidade.value;
  const faixas = faixasPreco[finalidade];

  if (!faixas) {
    filtros.preco.innerHTML = `<option value="">Escolha comprar ou alugar</option>`;
    filtros.preco.disabled = true;
    return;
  }

  filtros.preco.disabled = false;
  filtros.preco.innerHTML = `<option value="">Qualquer valor</option>`;

  faixas.forEach((valor) => {
    const texto = formatarPreco({ preco: valor, finalidade: finalidade });
    filtros.preco.innerHTML += `<option value="${valor}">Até ${texto}</option>`;
  });
}

atualizarPrecos();
// Filtra os imóveis de acordo com o que foi escolhido nos filtros
function aplicarFiltros() {
  const finalidade = filtros.finalidade.value;
  const tipo = filtros.tipo.value;
  const cidade = filtros.cidade.value;
  const precoMax = Number(filtros.preco.value);

  const resultado = imoveis.filter((imovel) => {
    if (finalidade && imovel.finalidade !== finalidade) return false;
    if (tipo && imovel.tipo !== tipo) return false;
    if (cidade && imovel.cidade !== cidade) return false;
    if (precoMax && imovel.preco > precoMax) return false;
    return true;
  });

  mostrarImoveis(resultado);
}

// Sempre que qualquer filtro mudar, filtra de novo
filtros.addEventListener("change", (evento) => {
  if (evento.target.name === "finalidade") atualizarPrecos();
  aplicarFiltros();
});
