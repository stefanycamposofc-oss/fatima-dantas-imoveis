// Função do servidor (Vercel): guarda e devolve os contatos do painel.
// Só ela conhece a chave secreta do Sanity (SANITY_TOKEN) e o hash da senha (SENHA_HASH).
const { createHash, timingSafeEqual } = require("node:crypto");

const PROJETO = "0db5eilz";
const DATASET = "clientes"; // o cofre privado
const VERSAO = "v2025-01-01";
const ID_DOCUMENTO = "painel-clientes";
const STATUS_VALIDOS = ["novo", "chamei", "respondeu", "visitou", "fechou"];

// Confere a senha comparando o hash dela com o que está guardado na Vercel
function senhaCorreta(senha) {
  if (typeof senha !== "string" || !process.env.SENHA_HASH) return false;
  const hashDigitado = Buffer.from(createHash("sha256").update(senha).digest("hex"));
  const hashGuardado = Buffer.from(process.env.SENHA_HASH.trim().toLowerCase());
  return hashDigitado.length === hashGuardado.length && timingSafeEqual(hashDigitado, hashGuardado);
}

// Espera um tempo (usado para atrasar a resposta quando a senha está errada)
function esperar(milissegundos) {
  return new Promise((resolve) => setTimeout(resolve, milissegundos));
}

// Busca a lista de contatos no cofre do Sanity
async function carregarContatos() {
  const consulta = encodeURIComponent(`*[_id == "${ID_DOCUMENTO}"][0].contatos`);
  const resposta = await fetch(`https://${PROJETO}.api.sanity.io/${VERSAO}/data/query/${DATASET}?query=${consulta}`, {
    headers: { Authorization: `Bearer ${process.env.SANITY_TOKEN}` },
  });
  if (!resposta.ok) throw new Error("Erro ao ler do Sanity");
  const dados = await resposta.json();
  return dados.result || [];
}

// Deixa cada contato só com os campos esperados (e com tamanhos limitados)
function limparContato(contato) {
  return {
    _key: String(contato.id),
    id: Number(contato.id),
    nome: String(contato.nome ?? "").slice(0, 120),
    telefone: String(contato.telefone ?? "")
      .replace(/\D/g, "")
      .slice(0, 15),
    problemas: Array.isArray(contato.problemas)
      ? contato.problemas.slice(0, 5).map((p) => String(p).slice(0, 100))
      : [],
    status: STATUS_VALIDOS.includes(contato.status) ? contato.status : "novo",
  };
}

// Salva a lista inteira de contatos no cofre do Sanity
async function salvarContatos(contatos) {
  const resposta = await fetch(`https://${PROJETO}.api.sanity.io/${VERSAO}/data/mutate/${DATASET}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.SANITY_TOKEN}`,
    },
    body: JSON.stringify({
      mutations: [{ createOrReplace: { _id: ID_DOCUMENTO, _type: "painelClientes", contatos } }],
    }),
  });
  if (!resposta.ok) throw new Error("Erro ao salvar no Sanity");
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ erro: "Método não permitido" });

  const { acao, senha, contatos } = req.body || {};

  if (!senhaCorreta(senha)) {
    await esperar(1500);
    return res.status(401).json({ erro: "Senha incorreta" });
  }

  try {
    if (acao === "carregar") {
      return res.status(200).json({ contatos: await carregarContatos() });
    }

    if (acao === "salvar") {
      if (!Array.isArray(contatos) || contatos.length > 5000) {
        return res.status(400).json({ erro: "Lista de contatos inválida" });
      }
      await salvarContatos(contatos.map(limparContato));
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ erro: "Ação inválida" });
  } catch {
    return res.status(500).json({ erro: "Erro no servidor. Tente de novo." });
  }
};
