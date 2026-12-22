// ===== LER A LISTA =====

// Todos os DDDs que existem no Brasil
const DDDS_VALIDOS = [
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "21",
  "22",
  "24",
  "27",
  "28",
  "31",
  "32",
  "33",
  "34",
  "35",
  "37",
  "38",
  "41",
  "42",
  "43",
  "44",
  "45",
  "46",
  "47",
  "48",
  "49",
  "51",
  "53",
  "54",
  "55",
  "61",
  "62",
  "63",
  "64",
  "65",
  "66",
  "67",
  "68",
  "69",
  "71",
  "73",
  "74",
  "75",
  "77",
  "79",
  "81",
  "82",
  "83",
  "84",
  "85",
  "86",
  "87",
  "88",
  "89",
  "91",
  "92",
  "93",
  "94",
  "95",
  "96",
  "97",
  "98",
  "99",
];

// Deixa só os números do telefone e tira o 55 do Brasil, se tiver
function limparTelefone(texto) {
  let numero = texto.replace(/\D/g, "");
  if (numero.startsWith("55") && numero.length >= 12) numero = numero.slice(2);
  return numero;
}

// Confere o número e devolve uma lista de problemas (vazia se estiver tudo certo)
function verificarTelefone(numero) {
  const problemas = [];

  if (numero.length === 0) {
    problemas.push("Número não encontrado");
    return problemas;
  }
  if (numero.length < 11) problemas.push("Faltam dígitos (celular com DDD tem 11)");
  if (numero.length > 11) problemas.push("Tem dígitos a mais");

  const ddd = numero.slice(0, 2);
  if (!DDDS_VALIDOS.includes(ddd)) problemas.push(`DDD ${ddd} não existe`);

  if (numero[2] !== "9") problemas.push("Celular deveria começar com 9 depois do DDD");

  return problemas;
}

// Lê uma linha da lista e separa nome e telefone
function lerLinha(linha) {
  const texto = linha.trim();
  if (!texto) return null;

  // Procura o pedaço que parece telefone (o último, se tiver mais de um)
  const encontrados = texto.match(/\+?\(?\d[\d\s().-]{6,}\d/g);
  const telefoneOriginal = encontrados ? encontrados[encontrados.length - 1] : "";

  // O nome é o que sobra, sem a numeração do começo e sem o traço do fim
  const nome = texto
    .replace(telefoneOriginal, "")
    .replace(/^\s*\d+\s*[.)-]?\s*/, "")
    .replace(/[\s\-–:|,]+$/, "")
    .trim();

  const telefone = limparTelefone(telefoneOriginal);

  return { nome, telefone, problemas: verificarTelefone(telefone) };
}

// ===== CONTATOS =====
// Carrega os contatos salvos no navegador (ou começa com a lista vazia)
let contatos = [];
try {
  contatos = JSON.parse(localStorage.getItem("fd-clientes")) || [];
} catch {
  contatos = [];
}

// Guarda os contatos no navegador
function salvarContatos() {
  try {
    localStorage.setItem("fd-clientes", JSON.stringify(contatos));
  } catch {
    aviso.textContent = "Não foi possível salvar neste navegador.";
  }
}

// Etapas de cada contato, na ordem
const STATUS = [
  { valor: "novo", nome: "Novo" },
  { valor: "chamei", nome: "Chamei" },
  { valor: "respondeu", nome: "Respondeu" },
  { valor: "visitou", nome: "Visitou" },
  { valor: "fechou", nome: "Fechou" },
];

// Qual filtro está escolhido agora ("todos" mostra tudo)
let filtroAtual = "todos";

const campoLista = document.querySelector("#campo-lista");
const botaoAdicionar = document.querySelector("#botao-adicionar");
const aviso = document.querySelector("#aviso");
const resumo = document.querySelector("#resumo");
const filtrosStatus = document.querySelector("#filtros-status");
const listaClientes = document.querySelector("#lista-clientes");

// Mostra o telefone bonito: 61990000001 vira (61) 99000-0001
function formatarTelefone(numero) {
  if (numero.length !== 11) return numero || "sem número";
  return `(${numero.slice(0, 2)}) ${numero.slice(2, 7)}-${numero.slice(7)}`;
}

// Monta o cartão de um contato
function criarCartao(contato) {
  const suspeito = contato.problemas.length > 0;
  const primeiroNome = contato.nome.split(" ")[0];
  const mensagem = `Olá, ${primeiroNome}! Sou a Fátima Dantas, corretora de imóveis. Recebi seu contato e posso te ajudar a encontrar seu imóvel. Você procura pra comprar ou pra alugar?`;
  const linkWhatsApp = `https://wa.me/55${contato.telefone}?text=${encodeURIComponent(mensagem)}`;

  const listaProblemas = contato.problemas.map((problema) => `<li>${problema}</li>`).join("");
  const opcoesStatus = STATUS.map(
    (etapa) =>
      `<option value="${etapa.valor}" ${contato.status === etapa.valor ? "selected" : ""}>${etapa.nome}</option>`,
  ).join("");

  return `
    <article class="rounded-2xl bg-white p-5 shadow-sm ${suspeito ? "ring-2 ring-red-500" : ""}">
      <div class="flex items-start justify-between gap-4">
        <h3 class="font-serif text-xl text-marinho">${contato.nome || "Sem nome"}</h3>
        <select data-id="${contato.id}" aria-label="Status de ${contato.nome}" class="rounded-xl border border-marinho/20 bg-creme px-3 py-2 text-sm text-marinho">
          ${opcoesStatus}
        </select>
      </div>
      <p class="mt-1 text-lg ${suspeito ? "font-semibold text-red-600" : "text-grafite"}">${formatarTelefone(contato.telefone)}</p>
      ${suspeito ? `<ul class="mt-2 list-disc pl-5 text-sm text-red-600">${listaProblemas}</ul>` : ""}
      <div class="mt-4 flex flex-wrap gap-3">
        <a href="${linkWhatsApp}" data-id="${contato.id}" target="_blank" rel="noopener" class="rounded-full bg-marinho px-5 py-2 text-sm font-semibold text-creme hover:bg-dourado">
          Chamar no WhatsApp
        </a>
        <button type="button" data-acao="corrigir" data-id="${contato.id}" class="rounded-full border border-marinho/30 px-4 py-2 text-sm text-marinho hover:border-marinho">
          Corrigir número
        </button>
        <button type="button" data-acao="apagar" data-id="${contato.id}" class="rounded-full px-4 py-2 text-sm text-grafite/60 hover:text-red-600">
          Apagar
        </button>
      </div>
    </article>
  `;
}

// Monta os botões de filtro, com a quantidade de contatos em cada etapa
function mostrarFiltros() {
  const opcoes = [{ valor: "todos", nome: "Todos" }, ...STATUS];

  filtrosStatus.innerHTML = opcoes
    .map((opcao) => {
      const quantidade =
        opcao.valor === "todos" ? contatos.length : contatos.filter((contato) => contato.status === opcao.valor).length;
      const ativo = filtroAtual === opcao.valor;
      const estilo = ativo ? "bg-marinho text-creme" : "border border-marinho/30 text-marinho hover:border-marinho";
      return `<button type="button" data-filtro="${opcao.valor}" class="rounded-full px-4 py-2 text-sm ${estilo}">${opcao.nome} (${quantidade})</button>`;
    })
    .join("");
}

// Mostra os contatos na tela (só os do filtro escolhido)
function mostrarContatos() {
  salvarContatos();

  const visiveis = filtroAtual === "todos" ? contatos : contatos.filter((contato) => contato.status === filtroAtual);
  listaClientes.innerHTML = visiveis.map(criarCartao).join("");

  const paraConferir = contatos.filter((contato) => contato.problemas.length > 0).length;
  resumo.textContent = contatos.length === 0 ? "" : `${contatos.length} contatos · ${paraConferir} pra conferir`;

  mostrarFiltros();
}

// Botão "Adicionar contatos": lê a lista e coloca os novos no topo
botaoAdicionar.addEventListener("click", () => {
  const linhas = campoLista.value.split("\n");
  const novos = linhas
    .map(lerLinha)
    .filter((contato) => contato !== null)
    .map((contato, i) => ({ ...contato, id: Date.now() + i, status: "novo" }));

  if (novos.length === 0) {
    aviso.textContent = "Cole a lista na caixa acima antes de adicionar.";
    return;
  }

  contatos = [...novos, ...contatos];
  const paraConferir = novos.filter((contato) => contato.problemas.length > 0).length;
  aviso.textContent = `${novos.length} contatos adicionados${paraConferir ? `, ${paraConferir} pra conferir` : ""}.`;
  campoLista.value = "";
  filtroAtual = "todos";
  mostrarContatos();
});

// Cliques dentro dos cartões: WhatsApp, corrigir número e apagar
listaClientes.addEventListener("click", (evento) => {
  // Ao chamar no WhatsApp, um contato "Novo" passa sozinho para "Chamei"
  const linkWhatsApp = evento.target.closest("a[data-id]");
  if (linkWhatsApp) {
    const contato = contatos.find((item) => item.id === Number(linkWhatsApp.dataset.id));
    if (contato && contato.status === "novo") {
      contato.status = "chamei";
      mostrarContatos();
    }
    return;
  }

  const botao = evento.target.closest("button[data-acao]");
  if (!botao) return;

  const contato = contatos.find((item) => item.id === Number(botao.dataset.id));
  if (!contato) return;

  if (botao.dataset.acao === "corrigir") {
    const novoNumero = prompt(`Número correto de ${contato.nome}:`, formatarTelefone(contato.telefone));
    if (novoNumero === null) return;
    contato.telefone = limparTelefone(novoNumero);
    contato.problemas = verificarTelefone(contato.telefone);
  }

  if (botao.dataset.acao === "apagar") {
    if (!confirm(`Apagar ${contato.nome}?`)) return;
    contatos = contatos.filter((item) => item.id !== contato.id);
  }

  aviso.textContent = "";
  mostrarContatos();
});

// Mudar o status no menu do cartão
listaClientes.addEventListener("change", (evento) => {
  const menu = evento.target.closest("select[data-id]");
  if (!menu) return;

  const contato = contatos.find((item) => item.id === Number(menu.dataset.id));
  if (!contato) return;

  contato.status = menu.value;
  mostrarContatos();
});

// Clicar num filtro mostra só os contatos daquela etapa
filtrosStatus.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button[data-filtro]");
  if (!botao) return;

  filtroAtual = botao.dataset.filtro;
  mostrarContatos();
});

// ===== SENHA =====
// "Impressão digital" (hash SHA-256) da senha. A senha em si não fica no código.
const SENHA_HASH = "f478ac2577c3aa983b696dec8c7218ef4db65d04ce927cfd8a14d667d1875b51";

const telaSenha = document.querySelector("#tela-senha");
const campoSenha = document.querySelector("#campo-senha");
const erroSenha = document.querySelector("#erro-senha");
const painel = document.querySelector("#painel");

// Calcula o hash de um texto
async function calcularHash(texto) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Esconde a senha, mostra o painel e os contatos salvos
function liberarPainel() {
  telaSenha.classList.add("hidden");
  painel.classList.remove("hidden");
  mostrarContatos();
}

telaSenha.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const hashDigitado = await calcularHash(campoSenha.value);

  if (hashDigitado === SENHA_HASH) {
    sessionStorage.setItem("fd-liberado", "sim");
    liberarPainel();
  } else {
    erroSenha.classList.remove("hidden");
    campoSenha.value = "";
  }
});

// Se ela já entrou nesta aba, não pede a senha de novo
if (sessionStorage.getItem("fd-liberado") === "sim") liberarPainel();
