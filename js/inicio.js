// Mostra na página inicial os imóveis marcados como destaque no Sanity
async function iniciar() {
  const carregou = await carregarImoveis();
  if (!carregou) {
    document.querySelector("#destaques").innerHTML = `<p class="text-grafite/70">${MENSAGEM_ERRO_IMOVEIS}</p>`;
    return;
  }

  const destaques = imoveis.filter((imovel) => imovel.destaque);
  const lista = destaques.length > 0 ? destaques : imoveis;

  // Sem nenhum imóvel cadastrado: mostra um aviso no lugar dos cards
  if (lista.length === 0) {
    document.querySelector("#destaques").innerHTML = `
      <div class="col-span-full rounded-2xl border border-marinho/10 bg-white px-6 py-12 text-center">
        <p class="font-serif text-2xl text-marinho">Novos imóveis chegando em breve!</p>
        <p class="mt-3 text-grafite/70">Enquanto isso, me chama no WhatsApp que eu te ajudo a encontrar o imóvel ideal.</p>
        <a href="https://wa.me/5561984740284?text=Ol%C3%A1%2C%20F%C3%A1tima!%20Vim%20pelo%20site%20e%20gostaria%20de%20ajuda%20para%20encontrar%20um%20im%C3%B3vel."
          target="_blank" rel="noopener"
          class="mt-6 inline-block rounded-full bg-dourado px-6 py-3 font-semibold text-marinho hover:opacity-90">Falar no WhatsApp</a>
      </div>`;
    return;
  }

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
