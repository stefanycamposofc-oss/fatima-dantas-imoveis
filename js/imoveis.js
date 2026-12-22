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

// Faixas de preço para cada finalidade
const faixasPreco = {
  venda: [150000, 200000, 300000, 400000, 500000, 700000, 1000000],
  aluguel: [800, 1000, 1500, 2000, 3000, 5000],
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
    filtros.preco.innerHTML += `<option value="ate:${valor}">Até ${texto}</option>`;
  });

  // Última opção: acima do maior valor da lista
  const maior = faixas[faixas.length - 1];
  const textoMaior = formatarPreco({ preco: maior, finalidade: finalidade });
  filtros.preco.innerHTML += `<option value="acima:${maior}">Acima de ${textoMaior}</option>`;
}

atualizarPrecos();
// Filtra os imóveis de acordo com o que foi escolhido nos filtros
function aplicarFiltros() {
  const finalidade = filtros.finalidade.value;
  const tipo = filtros.tipo.value;
  const cidade = filtros.cidade.value;
  const [regraPreco, textoPreco] = filtros.preco.value.split(":");
  const valorPreco = Number(textoPreco);

  const resultado = imoveis.filter((imovel) => {
    if (finalidade && imovel.finalidade !== finalidade) return false;
    if (tipo && imovel.tipo !== tipo) return false;
    if (cidade && imovel.cidade !== cidade) return false;
    if (regraPreco === "ate" && imovel.preco > valorPreco) return false;
    if (regraPreco === "acima" && imovel.preco <= valorPreco) return false;
    return true;
  });

  mostrarImoveis(resultado);
}

// Sempre que qualquer filtro mudar, filtra de novo
filtros.addEventListener("change", (evento) => {
  if (evento.target.name === "finalidade") atualizarPrecos();
  aplicarFiltros();
});

// Busca os imóveis no Sanity e só depois mostra na tela
async function iniciar() {
  const carregou = await carregarImoveis();
  if (!carregou) {
    contador.textContent = MENSAGEM_ERRO_IMOVEIS;
    return;
  }
  mostrarImoveis(imoveis);
  preencherCidades();
}

iniciar();
