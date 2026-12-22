// Lê o "id" do endereço da página (ex.: imovel.html?id=1)
const parametros = new URLSearchParams(window.location.search);
const id = parametros.get("id");

// Pega os elementos da página
const areaImovel = document.querySelector("#imovel");
const naoEncontrado = document.querySelector("#nao-encontrado");

// Preenche a página com as informações do imóvel
function mostrarImovel(imovel) {
  const titulo = `${nomesTipo[imovel.tipo]} em ${imovel.bairro}`;
  document.title = `${titulo} | Fátima Dantas Imóveis`;

  document.querySelector("#finalidade").textContent = imovel.finalidade === "venda" ? "Venda" : "Aluguel";
  document.querySelector("#titulo").textContent = titulo;
  document.querySelector("#local").textContent = `${imovel.bairro}, ${imovel.cidade}`;
  document.querySelector("#preco").textContent = formatarPreco(imovel);
  document.querySelector("#descricao").textContent = imovel.descricao || "";

  const detalhes = [];
  if (imovel.quartos) detalhes.push(plural(imovel.quartos, "quarto", "quartos"));
  if (imovel.banheiros) detalhes.push(plural(imovel.banheiros, "banheiro", "banheiros"));
  if (imovel.vagas) detalhes.push(plural(imovel.vagas, "vaga", "vagas"));
  detalhes.push(`${imovel.area} m²`);

  document.querySelector("#detalhes").innerHTML = detalhes
    .map(
      (item) =>
        `<li class="rounded-full border border-marinho/20 bg-white px-4 py-2 text-sm text-marinho">${item}</li>`,
    )
    .join("");

  // Botão do WhatsApp com mensagem citando o imóvel
  const textoCodigo = imovel.codigo ? ` Cód. ${imovel.codigo}` : "";
  const mensagem = `Olá, Fátima! Tenho interesse no imóvel${textoCodigo}: ${titulo}, ${imovel.cidade} - ${formatarPreco(imovel)}.`;
  document.querySelector("#whatsapp").href = `https://wa.me/5561984740284?text=${encodeURIComponent(mensagem)}`;
}

// Mostra a foto principal e as miniaturas (clicar numa miniatura troca a foto principal)
function mostrarFotos(imovel) {
  const fotos = imovel.fotos || [imovel.foto];
  const titulo = `${nomesTipo[imovel.tipo]} em ${imovel.bairro}`;
  const fotoPrincipal = document.querySelector("#foto-principal");
  const miniaturas = document.querySelector("#miniaturas");

  if (fotos[0]) fotoPrincipal.src = fotos[0];
  fotoPrincipal.alt = titulo;

  if (fotos.length < 2) return;

  miniaturas.innerHTML = fotos
    .map(
      (foto, i) => `
      <button type="button" data-foto="${foto}" class="overflow-hidden rounded-xl ring-2 ring-transparent hover:ring-dourado">
        <img src="${foto}" alt="Foto ${i + 1} de ${escaparHTML(titulo)}" class="aspect-square w-full bg-marinho/10 object-cover" />
      </button>`,
    )
    .join("");

  miniaturas.addEventListener("click", (evento) => {
    const botao = evento.target.closest("button");
    if (!botao) return;
    fotoPrincipal.src = botao.dataset.foto;
  });
}

// Busca os imóveis no Sanity, procura o do link e preenche a página
async function iniciar() {
  const carregou = await carregarImoveis();
  const imovel = imoveis.find((item) => item.id === id);

  if (!imovel) {
    areaImovel.classList.add("hidden");
    if (!carregou) naoEncontrado.textContent = MENSAGEM_ERRO_IMOVEIS;
    naoEncontrado.classList.remove("hidden");
  } else {
    mostrarImovel(imovel);
    mostrarFotos(imovel);
  }
}

iniciar();
