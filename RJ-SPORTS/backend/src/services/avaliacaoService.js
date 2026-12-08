/* ==========================================================
   Avaliações de clientes
   Só pode avaliar quem recebeu o produto: a encomenda tem de
   estar "Entregue", conter o produto e o telefone tem de
   coincidir (a mesma verificação de "Acompanhar encomenda").
   O nome mostrado na loja vem da encomenda ("Ana M."), não do
   que o cliente escreve. Publicadas logo; o painel pode
   escondê-las ou apagá-las.
   ========================================================== */

const prisma = require("../config/database");
const { erros } = require("../utils/erros");
const { normalizarTelefone } = require("../utils/formatos");

/** "Ana Maria Silva" → "Ana S." */
function nomeCurto(nome) {
  const partes = String(nome || "").trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return "Cliente";
  return partes.length > 1 ? partes[0] + " " + partes[partes.length - 1][0].toUpperCase() + "." : partes[0];
}

const paraLoja = (a) => ({ nome: a.nome, estrelas: a.estrelas, comentario: a.comentario || "", data: a.criadaEm.toISOString() });

/** Avaliações visíveis de um produto (as mais recentes primeiro) */
async function listarProduto(produtoId) {
  const lista = await prisma.avaliacao.findMany({
    where: { produtoId, visivel: true },
    orderBy: { criadaEm: "desc" },
    take: 50
  });
  return lista.map(paraLoja);
}

/** Média e total por produto (para o catálogo) */
async function resumos() {
  const grupos = await prisma.avaliacao.groupBy({
    by: ["produtoId"],
    where: { visivel: true },
    _avg: { estrelas: true },
    _count: { _all: true }
  });
  const mapa = {};
  grupos.forEach((g) => {
    mapa[g.produtoId] = { media: Math.round((g._avg.estrelas || 0) * 10) / 10, total: g._count._all };
  });
  return mapa;
}

/** Produtos desta encomenda já avaliados (para o "Acompanhar") */
async function avaliadosDaEncomenda(numero) {
  const lista = await prisma.avaliacao.findMany({ where: { encomendaNumero: numero }, select: { produtoId: true } });
  return lista.map((a) => a.produtoId);
}

async function criar(dados) {
  const tel = normalizarTelefone(dados.telefone);
  const enc = tel && /^RJS-\d{6}$/.test(dados.numero)
    ? await prisma.encomenda.findUnique({ where: { numero: dados.numero }, include: { itens: true } })
    : null;
  // a mesma resposta para "não existe" e "telefone errado"
  if (!enc || normalizarTelefone(enc.clienteTelefone) !== tel) {
    throw erros.naoEncontrado("Encomenda não encontrada. Confirme o número e o telefone.");
  }
  if (enc.estado !== "Entregue") {
    throw erros.pedidoInvalido("Só pode avaliar depois de receber a encomenda.");
  }
  if (!enc.itens.some((i) => i.produtoId === dados.produtoId)) {
    throw erros.pedidoInvalido("Este produto não faz parte da encomenda.");
  }
  const existe = await prisma.avaliacao.findUnique({
    where: { produtoId_encomendaNumero: { produtoId: dados.produtoId, encomendaNumero: enc.numero } }
  });
  if (existe) throw erros.conflito("Já avaliou este produto. Obrigado!");

  const a = await prisma.avaliacao.create({
    data: {
      produtoId: dados.produtoId,
      encomendaNumero: enc.numero,
      nome: nomeCurto(enc.clienteNome),
      estrelas: dados.estrelas,
      comentario: dados.comentario ? dados.comentario.trim() : null
    }
  });
  const produto = await prisma.produto.findUnique({ where: { id: a.produtoId }, select: { nome: true } });
  await require("./telegramService").avisarAvaliacao(a, produto && produto.nome);
  return paraLoja(a);
}

/* ---------- Painel ---------- */
async function listarTodas() {
  const [lista, produtos] = await Promise.all([
    prisma.avaliacao.findMany({ orderBy: { criadaEm: "desc" } }),
    prisma.produto.findMany({ select: { id: true, nome: true } })
  ]);
  const nomes = Object.fromEntries(produtos.map((p) => [p.id, p.nome]));
  return lista.map((a) => Object.assign(paraLoja(a), {
    id: a.id, produtoId: a.produtoId, produto: nomes[a.produtoId] || "(produto apagado)",
    encomenda: a.encomendaNumero, visivel: a.visivel
  }));
}

async function mudarVisibilidade(id, visivel) {
  const a = await prisma.avaliacao.update({ where: { id }, data: { visivel } }).catch(() => null);
  if (!a) throw erros.naoEncontrado("Avaliação não encontrada.");
  return { id: a.id, visivel: a.visivel };
}

async function apagar(id) {
  await prisma.avaliacao.delete({ where: { id } }).catch(() => {
    throw erros.naoEncontrado("Avaliação não encontrada.");
  });
}

module.exports = { listarProduto, resumos, avaliadosDaEncomenda, criar, listarTodas, mudarVisibilidade, apagar, nomeCurto };
