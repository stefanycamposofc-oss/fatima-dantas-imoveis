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

  // O nome é o que sobra, sem os números, sem a numeração do começo e sem o traço do fim
  const nome = (encontrados || [])
    .reduce((resto, numero) => resto.replace(numero, " "), texto)
    .replace(/^\s*\d+\s*[.)-]?\s*/, "")
    .replace(/[\s\-–:|,/]+$/, "")
    .replace(/\s+/g, " ")
    .trim();

  const telefone = limparTelefone(telefoneOriginal);
  const problemas = verificarTelefone(telefone);

  // Se a linha tem mais de um número, avisa para ela conferir qual é o certo
  if (encontrados && encontrados.length > 1) {
    problemas.push(`Mais de um número na linha (usei o último). Confira na folha.`);
  }

  return { nome, telefone, problemas };
}

// ===== CONTATOS =====
let contatos = [];
let senhaAtual = "";
let revAtual = null; // versão da lista que este aparelho tem
let filaSalvamento = Promise.resolve(); // salvamentos esperam na fila
let pendentes = []; // mudanças feitas neste aparelho que ainda não foram salvas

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

// ===== CONVERSA COM O SERVIDOR (api/clientes.js) =====
async function chamarServidor(dados) {
  try {
    const resposta = await fetch("/api/clientes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...dados, senha: senhaAtual }),
    });
    const conteudo = await resposta.json().catch(() => ({}));
    return { ok: resposta.ok, status: resposta.status, ...conteudo };
  } catch {
    return { ok: false, status: 0 };
  }
}

// ===== SALVAR SEM PERDER NADA =====
// Toda mudança passa por aqui: aplica na tela e entra na fila para salvar.
// "operacao" é uma função que recebe a lista e devolve a lista já com a mudança.
function alterar(operacao) {
  contatos = operacao(contatos);
  pendentes.push(operacao);
  mostrarContatos();
  filaSalvamento = filaSalvamento.then(salvarPendentes);
}

// Salva na nuvem. Se outro aparelho mudou a lista antes, pega a lista nova,
// reaplica as mudanças deste aparelho por cima e tenta salvar de novo.
async function salvarPendentes() {
  if (pendentes.length === 0) return;

  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const quantasEnviadas = pendentes.length;
    const resultado = await chamarServidor({ acao: "salvar", contatos, rev: revAtual });

    if (resultado.ok) {
      revAtual = resultado.rev || null;
      pendentes = pendentes.slice(quantasEnviadas);
      return;
    }

    if (resultado.status !== 409) {
      aviso.textContent = "Não foi possível salvar agora. Confira a internet e tente de novo.";
      return;
    }

    // Conflito: junta a lista nova da nuvem com as mudanças deste aparelho
    const atual = await chamarServidor({ acao: "carregar" });
    if (!atual.ok) {
      aviso.textContent = "Não foi possível salvar agora. Confira a internet e tente de novo.";
      return;
    }
    revAtual = atual.rev || null;
    contatos = pendentes.reduce((lista, operacao) => operacao(lista), atual.contatos || []);
    mostrarContatos();
  }

  aviso.textContent = "Não foi possível salvar. Recarregue a página e tente de novo.";
}

// Busca a lista mais nova na nuvem (mantendo as mudanças ainda não salvas)
async function recarregarDaNuvem() {
  const resultado = await chamarServidor({ acao: "carregar" });
  if (!resultado.ok) return;
  revAtual = resultado.rev || null;
  const novaLista = pendentes.reduce((lista, operacao) => operacao(lista), resultado.contatos || []);

  // Só redesenha a tela se algo mudou (assim não atrapalha quem está mexendo)
  if (JSON.stringify(novaLista) === JSON.stringify(contatos)) return;
  contatos = novaLista;
  mostrarContatos();
}

// Atualiza a lista sozinho para mostrar o que foi feito em outro aparelho
function buscarAtualizacoes() {
  if (!senhaAtual || pendentes.length > 0) return;
  filaSalvamento = filaSalvamento.then(recarregarDaNuvem);
}

// Quando ela volta para a aba ou para a janela do painel
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") buscarAtualizacoes();
});
window.addEventListener("focus", buscarAtualizacoes);

// E a cada 30 segundos, enquanto o painel estiver na tela
setInterval(() => {
  if (document.visibilityState === "visible") buscarAtualizacoes();
}, 30000);

// Deixa um texto "inofensivo" para colocar na tela: < > & " ' viram texto, nunca código
function escaparHTML(texto) {
  return String(texto ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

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
        <h3 class="font-serif text-xl text-marinho">${escaparHTML(contato.nome) || "Sem nome"}</h3>
        <select data-id="${contato.id}" aria-label="Status de ${escaparHTML(contato.nome)}" class="rounded-xl border border-marinho/20 bg-creme px-3 py-2 text-sm text-marinho">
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

  alterar((lista) => [...novos.filter((novo) => !lista.some((item) => item.id === novo.id)), ...lista]);
  const paraConferir = novos.filter((contato) => contato.problemas.length > 0).length;
  aviso.textContent = `${novos.length} contatos adicionados${paraConferir ? `, ${paraConferir} pra conferir` : ""}.`;
  campoLista.value = "";
  filtroAtual = "todos";
  mostrarContatos();
});

// Modal de confirmação para apagar (devolve true se ela clicar em "Apagar")
const modalApagar = document.querySelector("#modal-apagar");
const textoApagar = document.querySelector("#texto-apagar");

function confirmarApagar(nome) {
  textoApagar.textContent = `${nome || "Este contato"} vai sair da lista. Isso não pode ser desfeito.`;
  modalApagar.showModal();

  return new Promise((resolve) => {
    const responder = (resposta) => {
      modalApagar.close();
      resolve(resposta);
    };
    document.querySelector("#confirmar-apagar").onclick = () => responder(true);
    document.querySelector("#cancelar-apagar").onclick = () => responder(false);
    modalApagar.onclick = (evento) => {
      if (evento.target === modalApagar) responder(false);
    };
    modalApagar.oncancel = () => resolve(false);
  });
}

// Modal para corrigir o número (devolve o número digitado, ou null se ela cancelar)
const modalCorrigir = document.querySelector("#modal-corrigir");
const formCorrigir = document.querySelector("#form-corrigir");
const campoCorrigir = document.querySelector("#campo-corrigir");
const textoCorrigir = document.querySelector("#texto-corrigir");

function pedirNumero(nome, numeroAtual) {
  textoCorrigir.textContent = `Digite o número certo de ${nome || "este contato"}, com DDD.`;
  campoCorrigir.value = numeroAtual;
  modalCorrigir.showModal();
  campoCorrigir.select();

  return new Promise((resolve) => {
    const responder = (valor) => {
      modalCorrigir.close();
      resolve(valor);
    };
    formCorrigir.onsubmit = (evento) => {
      evento.preventDefault();
      responder(campoCorrigir.value);
    };
    document.querySelector("#cancelar-corrigir").onclick = () => responder(null);
    modalCorrigir.onclick = (evento) => {
      if (evento.target === modalCorrigir) responder(null);
    };
    modalCorrigir.oncancel = () => resolve(null);
  });
}

// Cliques dentro dos cartões: WhatsApp, corrigir número e apagar
listaClientes.addEventListener("click", async (evento) => {
  // Ao chamar no WhatsApp, um contato "Novo" passa sozinho para "Chamei"
  const linkWhatsApp = evento.target.closest("a[data-id]");
  if (linkWhatsApp) {
    const contato = contatos.find((item) => item.id === Number(linkWhatsApp.dataset.id));
    if (contato && contato.status === "novo") {
      const id = contato.id;
      alterar((lista) =>
        lista.map((item) => (item.id === id && item.status === "novo" ? { ...item, status: "chamei" } : item)),
      );
    }
    return;
  }

  const botao = evento.target.closest("button[data-acao]");
  if (!botao) return;

  const contato = contatos.find((item) => item.id === Number(botao.dataset.id));
  if (!contato) return;

  const id = contato.id;
  aviso.textContent = "";

  if (botao.dataset.acao === "corrigir") {
    const novoNumero = await pedirNumero(contato.nome, formatarTelefone(contato.telefone));
    if (novoNumero === null) return;
    const telefone = limparTelefone(novoNumero);
    const problemas = verificarTelefone(telefone);
    alterar((lista) => lista.map((item) => (item.id === id ? { ...item, telefone, problemas } : item)));
  }

  if (botao.dataset.acao === "apagar") {
    if (!(await confirmarApagar(contato.nome))) return;
    alterar((lista) => lista.filter((item) => item.id !== id));
  }
});

// Mudar o status no menu do cartão
listaClientes.addEventListener("change", (evento) => {
  const menu = evento.target.closest("select[data-id]");
  if (!menu) return;

  const contato = contatos.find((item) => item.id === Number(menu.dataset.id));
  if (!contato) return;

  const id = contato.id;
  const status = menu.value;
  alterar((lista) => lista.map((item) => (item.id === id ? { ...item, status } : item)));
});

// Clicar num filtro mostra só os contatos daquela etapa (não precisa salvar)
filtrosStatus.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button[data-filtro]");
  if (!botao) return;

  filtroAtual = botao.dataset.filtro;
  mostrarContatos();
});

// ===== SENHA =====
const telaSenha = document.querySelector("#tela-senha");
const campoSenha = document.querySelector("#campo-senha");
const botaoEntrar = document.querySelector("#botao-entrar");
const botaoVerSenha = document.querySelector("#ver-senha");
const erroSenha = document.querySelector("#erro-senha");
const painel = document.querySelector("#painel");

const MAX_TENTATIVAS = 3;
const MINUTOS_BLOQUEIO = 5;

// Ícones do olhinho (aberto = mostrar, riscado = esconder)
const ICONE_OLHO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-5"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`;
const ICONE_OLHO_RISCADO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-5"><path d="M2 12s3.5-7 10-7c2 0 3.8.7 5.2 1.7M22 12s-3.5 7-10 7c-2 0-3.8-.7-5.2-1.7"/><path d="M3 3l18 18"/></svg>`;

// Olhinho: mostra e esconde a senha
botaoVerSenha.innerHTML = ICONE_OLHO;
botaoVerSenha.addEventListener("click", () => {
  const escondida = campoSenha.type === "password";
  campoSenha.type = escondida ? "text" : "password";
  botaoVerSenha.innerHTML = escondida ? ICONE_OLHO_RISCADO : ICONE_OLHO;
  botaoVerSenha.setAttribute("aria-label", escondida ? "Esconder senha" : "Mostrar senha");
});

// Tentativas erradas ficam guardadas no navegador
function lerTentativas() {
  try {
    return JSON.parse(localStorage.getItem("fd-tentativas")) || { erros: 0, bloqueadoAte: 0 };
  } catch {
    return { erros: 0, bloqueadoAte: 0 };
  }
}

function guardarTentativas(tentativas) {
  try {
    localStorage.setItem("fd-tentativas", JSON.stringify(tentativas));
  } catch {}
}

// Mostra uma mensagem embaixo do botão Entrar
function mostrarErro(mensagem) {
  erroSenha.textContent = mensagem;
  erroSenha.classList.remove("hidden");
}

// Se estiver bloqueado, trava o botão e mostra quanto tempo falta
function conferirBloqueio() {
  const { bloqueadoAte } = lerTentativas();
  const faltam = bloqueadoAte - Date.now();

  if (faltam > 0) {
    const minutos = Math.ceil(faltam / 60000);
    botaoEntrar.disabled = true;
    mostrarErro(`Muitas tentativas. Tente de novo em ${minutos} ${minutos === 1 ? "minuto" : "minutos"}.`);
    return true;
  }

  botaoEntrar.disabled = false;
  if (erroSenha.textContent.startsWith("Muitas")) erroSenha.classList.add("hidden");
  return false;
}

// Esconde a senha, mostra o painel e os contatos
function liberarPainel() {
  telaSenha.classList.add("hidden");
  painel.classList.remove("hidden");
  mostrarContatos();
}

// Tenta entrar: o servidor confere a senha e já devolve os contatos
async function entrar(senha) {
  senhaAtual = senha;
  const resultado = await chamarServidor({ acao: "carregar" });

  if (resultado.ok) {
    guardarTentativas({ erros: 0, bloqueadoAte: 0 });
    sessionStorage.setItem("fd-senha", senha);
    contatos = resultado.contatos || [];
    revAtual = resultado.rev || null;
    liberarPainel();
    return true;
  }

  senhaAtual = "";
  sessionStorage.removeItem("fd-senha");
  return resultado.status;
}

telaSenha.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  if (conferirBloqueio()) return;

  botaoEntrar.disabled = true;
  botaoEntrar.textContent = "Entrando...";
  const resultado = await entrar(campoSenha.value);
  botaoEntrar.textContent = "Entrar";
  botaoEntrar.disabled = false;

  if (resultado === true) return;

  if (resultado !== 401) {
    mostrarErro("Não foi possível conectar. Confira a internet e tente de novo.");
    return;
  }

  // Senha errada: conta a tentativa e bloqueia depois de 3 erros
  const tentativas = lerTentativas();
  tentativas.erros += 1;
  campoSenha.value = "";

  if (tentativas.erros >= MAX_TENTATIVAS) {
    tentativas.erros = 0;
    tentativas.bloqueadoAte = Date.now() + MINUTOS_BLOQUEIO * 60000;
    guardarTentativas(tentativas);
    conferirBloqueio();
    return;
  }

  guardarTentativas(tentativas);
  const restantes = MAX_TENTATIVAS - tentativas.erros;
  mostrarErro(`Senha incorreta. ${restantes} ${restantes === 1 ? "tentativa restante" : "tentativas restantes"}.`);
});

// Ao abrir a página: confere o bloqueio e, se ela já entrou nesta aba, entra sozinha
conferirBloqueio();
setInterval(conferirBloqueio, 30000);

const senhaGuardada = sessionStorage.getItem("fd-senha");
if (senhaGuardada) entrar(senhaGuardada);
