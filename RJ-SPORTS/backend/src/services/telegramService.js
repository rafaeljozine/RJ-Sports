/* ==========================================================
   Avisos no Telegram (nova encomenda, nova avaliação)
   Variáveis: TELEGRAM_BOT_TOKEN (do @BotFather) e
              TELEGRAM_CHAT_ID (para onde enviar)
   Sem elas, nada é enviado e a loja funciona na mesma.
   Um aviso que falhe NUNCA impede a encomenda.
   ========================================================== */

const env = require("../config/env");

const PAGAMENTOS = { numerario: "Numerário", mpesa: "M-Pesa", emola: "e-Mola" };
const ESPERA_MS = 4000;

function esc(t) {
  return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function mt(valor) {
  return String(Math.round(Number(valor) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " MT";
}

function estado() {
  return { token: !!env.telegramToken, chat: !!env.telegramChat };
}

async function chamar(metodo, corpo) {
  const resposta = await fetch("https://api.telegram.org/bot" + env.telegramToken + "/" + metodo, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo || {}),
    signal: AbortSignal.timeout(ESPERA_MS)
  });
  const dados = await resposta.json().catch(() => ({}));
  if (!dados.ok) {
    const erro = new Error(dados.description || "O Telegram recusou o pedido (" + resposta.status + ").");
    erro.telegram = resposta.status;
    throw erro;
  }
  return dados.result;
}

/** Envia uma mensagem; lança erro se falhar */
async function enviar(texto, chat) {
  return chamar("sendMessage", {
    chat_id: chat || env.telegramChat,
    text: texto,
    parse_mode: "HTML",
    disable_web_page_preview: true
  });
}

/** Envia sem nunca lançar erro (para usar depois de uma encomenda) */
async function avisar(texto) {
  if (!env.telegramToken || !env.telegramChat) return;
  try {
    await enviar(texto);
  } catch (err) {
    console.warn("Aviso no Telegram falhou:", err.message);
  }
}

/** Conversas que já escreveram ao bot — para descobrir o TELEGRAM_CHAT_ID */
async function conversas() {
  const atualizacoes = await chamar("getUpdates", { limit: 100 });
  const vistas = new Map();
  for (const u of atualizacoes) {
    const m = u.message || u.channel_post || u.my_chat_member || {};
    const c = m.chat;
    if (!c) continue;
    const nome = c.title || [c.first_name, c.last_name].filter(Boolean).join(" ") || c.username || "";
    vistas.set(String(c.id), { id: String(c.id), nome, tipo: c.type === "private" ? "pessoa" : "grupo" });
  }
  return [...vistas.values()];
}

function linkPainel(caminho) {
  return env.urlSite ? env.urlSite + caminho : "";
}

function avisarEncomenda(enc) {
  const itens = (enc.itens || []).map((i) => {
    const variante = [i.tamanho, i.cor].filter(Boolean).join(", ");
    return "• " + esc(i.nome) + (variante ? " (" + esc(variante) + ")" : "") + " ×" + i.quantidade + " — " + mt(i.subtotal);
  }).join("\n");
  const link = linkPainel("/admin/detalhes-encomenda.html?n=" + encodeURIComponent(enc.numero));
  const texto =
    "🛒 <b>Nova encomenda " + esc(enc.numero) + "</b>\n" +
    esc(enc.clienteNome) + " · " + esc(enc.clienteTelefone) + "\n" +
    esc([enc.bairro, enc.cidade, enc.provincia].filter(Boolean).join(", ")) + "\n\n" +
    itens + "\n" +
    (enc.desconto ? "Desconto " + esc(enc.codigoDesconto || "") + ": −" + mt(enc.desconto) + "\n" : "") +
    "<b>Total: " + mt(enc.total) + "</b>" + (enc.taxaEntrega ? " + entrega " + mt(enc.taxaEntrega) : "") + "\n" +
    "Pagamento na entrega: " + esc(PAGAMENTOS[enc.pagamento] || enc.pagamento) +
    (enc.observacoes ? "\n📝 " + esc(enc.observacoes) : "") +
    (link ? '\n\n<a href="' + esc(link) + '">Abrir no painel</a>' : "");
  return avisar(texto);
}

function avisarAvaliacao(a, produtoNome) {
  const texto =
    "⭐ <b>Nova avaliação</b> — " + "★".repeat(a.estrelas) + "☆".repeat(5 - a.estrelas) + "\n" +
    esc(produtoNome || a.produtoId) + "\n" +
    esc(a.nome) + " · encomenda " + esc(a.encomendaNumero) +
    (a.comentario ? "\n«" + esc(a.comentario) + "»" : "") +
    (linkPainel("") ? '\n\n<a href="' + esc(linkPainel("/admin/avaliacoes.html")) + '">Ver no painel</a>' : "");
  return avisar(texto);
}

module.exports = { estado, enviar, conversas, avisarEncomenda, avisarAvaliacao };
