/* ==========================================================
   Relatório semanal no Telegram
   Últimos 7 dias, comparados com os 7 dias anteriores.
   Enviado à segunda de manhã (Vercel Cron, ver vercel.json)
   ou a pedido no painel (Configurações → Avisos no Telegram).
   ========================================================== */

const prisma = require("../config/database");
const env = require("../config/env");
const telegram = require("./telegramService");

const DIA = 24 * 60 * 60 * 1000;
const FUSO = "Africa/Maputo";

function mt(valor) {
  return String(Math.round(Number(valor) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " MT";
}

function esc(t) {
  return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function dataCurta(d) {
  return d.toLocaleDateString("pt-PT", { day: "numeric", month: "short", timeZone: FUSO });
}

function variacao(atual, antes) {
  if (!antes) return atual ? " (semana anterior: 0)" : "";
  const p = Math.round(((atual - antes) / antes) * 100);
  return " (" + (p > 0 ? "▲ +" : p < 0 ? "▼ " : "= ") + (p === 0 ? "" : p + "%") + " vs " + antes + ")";
}

function resumoPeriodo(encomendas) {
  const validas = encomendas.filter((e) => e.estado !== "Cancelada");
  const vendas = validas.reduce((s, e) => s + e.total, 0);
  let lucro = 0;
  let lucroCompleto = validas.length > 0;
  for (const e of validas) {
    if (e.itens.some((i) => i.custo == null)) { lucroCompleto = false; continue; }
    lucro += e.total - e.itens.reduce((s, i) => s + i.custo * i.quantidade, 0);
  }
  return {
    total: encomendas.length,
    validas: validas.length,
    vendas,
    lucro,
    lucroCompleto,
    porEstado: encomendas.reduce((m, e) => Object.assign(m, { [e.estado]: (m[e.estado] || 0) + 1 }), {})
  };
}

/** Calcula os números da semana (útil também para testes) */
async function calcular(agora = new Date()) {
  const inicio = new Date(agora.getTime() - 7 * DIA);
  const inicioAntes = new Date(agora.getTime() - 14 * DIA);

  const [estaSemana, semanaAntes, avaliacoes, carrinhos, porConfirmar] = await Promise.all([
    prisma.encomenda.findMany({ where: { data: { gte: inicio, lt: agora } }, include: { itens: true } }),
    prisma.encomenda.findMany({ where: { data: { gte: inicioAntes, lt: inicio } }, include: { itens: true } }),
    prisma.avaliacao.findMany({ where: { criadaEm: { gte: inicio, lt: agora } }, select: { estrelas: true } }),
    prisma.carrinhoAbandonado.count({ where: { estado: "aberto", atualizadoEm: { lt: new Date(agora.getTime() - 30 * 60 * 1000) } } }),
    prisma.encomenda.count({ where: { estado: "Recebida" } })
  ]);

  // mais vendidos (sem canceladas)
  const contagem = new Map();
  for (const e of estaSemana) {
    if (e.estado === "Cancelada") continue;
    for (const i of e.itens) {
      const atual = contagem.get(i.nome) || { nome: i.nome, unidades: 0, valor: 0 };
      atual.unidades += i.quantidade;
      atual.valor += i.subtotal;
      contagem.set(i.nome, atual);
    }
  }
  const top = [...contagem.values()].sort((a, b) => b.unidades - a.unidades || b.valor - a.valor).slice(0, 3);

  return {
    inicio,
    fim: agora,
    atual: resumoPeriodo(estaSemana),
    anterior: resumoPeriodo(semanaAntes),
    top,
    avaliacoes: {
      total: avaliacoes.length,
      media: avaliacoes.length ? avaliacoes.reduce((s, a) => s + a.estrelas, 0) / avaliacoes.length : 0
    },
    carrinhos,
    porConfirmar
  };
}

function texto(r) {
  const a = r.atual;
  const linhas = [
    "📊 <b>Relatório semanal — RJ Sports</b>",
    esc(dataCurta(r.inicio) + " a " + dataCurta(new Date(r.fim.getTime() - 1))),
    "",
    "🛒 Encomendas: <b>" + a.total + "</b>" + variacao(a.total, r.anterior.total)
  ];
  if (a.total) {
    linhas.push("💰 Vendas: <b>" + mt(a.vendas) + "</b>" + (r.anterior.vendas ? " (antes: " + mt(r.anterior.vendas) + ")" : ""));
    if (a.validas) linhas.push("🧾 Valor médio: " + mt(a.vendas / a.validas));
    if (a.lucroCompleto) linhas.push("📈 Lucro estimado: " + mt(a.lucro));
    const estados = ["Recebida", "Confirmada", "Enviada", "Entregue", "Cancelada"]
      .filter((s) => a.porEstado[s]).map((s) => s + " " + a.porEstado[s]);
    if (estados.length) linhas.push("📦 " + estados.join(" · "));
  }
  if (r.top.length) {
    linhas.push("", "🏆 <b>Mais vendidos</b>");
    r.top.forEach((p, i) => linhas.push((i + 1) + ". " + esc(p.nome) + " — " + p.unidades + " un. (" + mt(p.valor) + ")"));
  }
  linhas.push("");
  if (r.avaliacoes.total) {
    linhas.push("⭐ Avaliações novas: " + r.avaliacoes.total + " (média " + r.avaliacoes.media.toFixed(1).replace(".", ",") + ")");
  }
  if (r.porConfirmar) linhas.push("⏳ Encomendas por confirmar: <b>" + r.porConfirmar + "</b>");
  if (r.carrinhos) linhas.push("🛍 Carrinhos abandonados por contactar: " + r.carrinhos);
  if (!a.total && !r.porConfirmar) linhas.push("Semana calma. Partilhe os produtos nas redes sociais! 💪");
  if (env.urlSite) linhas.push("", '<a href="' + esc(env.urlSite + "/admin/relatorios.html") + '">Ver relatórios no painel</a>');
  return linhas.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** Calcula e envia; lança erro se o Telegram não estiver configurado ou falhar */
async function enviar(agora) {
  const r = await calcular(agora);
  await telegram.enviar(texto(r));
  return r;
}

module.exports = { calcular, texto, enviar };
