// Mostra na página inicial os imóveis marcados como destaque no Sanity
async function iniciar() {
  const carregou = await carregarImoveis();
  if (!carregou) {
    document.querySelector("#destaques").innerHTML = `<p class="text-grafite/70">${MENSAGEM_ERRO_IMOVEIS}</p>`;
    return;
  }

  const destaques = imoveis.filter((imovel) => imovel.destaque);
  const lista = destaques.length > 0 ? destaques : imoveis;

  document.querySelector("#destaques").innerHTML = lista.slice(0, 3).map(criarCard).join("");
}

iniciar();

// ===== FORMULÁRIO DE CONTATO =====
// Envia pro Formspree sem sair do site e mostra uma mensagem de confirmação
const formContato = document.querySelector("#form-contato");
const statusForm = document.querySelector("#status-form");
const modalSucesso = document.querySelector("#modal-sucesso");
const fecharModal = document.querySelector("#fechar-modal");

// Fecha o modal pelo botão ou clicando fora da caixa
fecharModal.addEventListener("click", () => modalSucesso.close());
modalSucesso.addEventListener("click", (evento) => {
  if (evento.target === modalSucesso) modalSucesso.close();
});

formContato.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const botao = formContato.querySelector('button[type="submit"]');
  botao.disabled = true;
  botao.textContent = "Enviando...";

  try {
    const resposta = await fetch(formContato.action, {
      method: "POST",
      body: new FormData(formContato),
      headers: { Accept: "application/json" },
    });
    if (!resposta.ok) throw new Error("Falha no envio");

    formContato.reset();
    statusForm.textContent = "";
    modalSucesso.showModal();
  } catch {
    statusForm.textContent = "Não foi possível enviar agora. Tente de novo ou me chame no WhatsApp.";
  }

  botao.disabled = false;
  botao.textContent = "Enviar";
});
