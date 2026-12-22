// Mostra na página inicial os imóveis marcados como destaque no Sanity
async function iniciar() {
  await carregarImoveis();

  const destaques = imoveis.filter((imovel) => imovel.destaque);
  const lista = destaques.length > 0 ? destaques : imoveis;

  document.querySelector("#destaques").innerHTML = lista.slice(0, 3).map(criarCard).join("");
}

iniciar();
