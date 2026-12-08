/* ==========================================================
   Promoções com prazo (ex.: −20% em Camisolas até domingo)
   O preço com desconto é calculado SEMPRE aqui, no servidor:
   no catálogo, no checkout e no carrinho abandonado.
   Se duas promoções apanharem o mesmo produto, vale a maior.
   ========================================================== */

const prisma = require("../config/database");
const { erros } = require("../utils/erros");

function lerLista(texto) {
  try {
    const v = JSON.parse(texto || "[]");
    return Array.isArray(v) ? v : [];
  } catch (e) {
    return [];
  }
}

function paraApi(p) {
  return {
    id: p.id,
    nome: p.nome,
    percentagem: p.percentagem,
    alvo: p.alvo,
    categoriaId: p.categoriaId || "",
    produtos: lerLista(p.produtos),
    inicio: p.inicio.toISOString(),
    fim: p.fim.toISOString(),
    ativa: p.ativa
  };
}

function paraBd(d) {
  return {
    nome: d.nome.trim(),
    percentagem: d.percentagem,
    alvo: d.alvo,
    categoriaId: d.alvo === "categoria" ? d.categoriaId : null,
    produtos: JSON.stringify(d.alvo === "produtos" ? [...new Set(d.produtos)] : []),
    inicio: new Date(d.inicio),
    fim: new Date(d.fim),
    ativa: d.ativa
  };
}

/** Promoções a decorrer neste momento */
async function aDecorrer(agora = new Date()) {
  const lista = await prisma.promocao.findMany({
    where: { ativa: true, inicio: { lte: agora }, fim: { gt: agora } }
  });
  return lista.map(paraApi);
}

function abrange(promo, produto) {
  if (promo.alvo === "todos") return true;
  if (promo.alvo === "categoria") return promo.categoriaId === produto.categoriaId || promo.categoriaId === produto.categoria;
  return promo.produtos.includes(produto.id);
}

/** A melhor promoção para um produto (ou null) */
function melhor(promos, produto) {
  let escolhida = null;
  for (const p of promos) {
    if (abrange(p, produto) && (!escolhida || p.percentagem > escolhida.percentagem)) escolhida = p;
  }
  return escolhida;
}

// arredonda às dezenas (1 387,5 → 1 390 MT); preços pequenos ficam exatos
function precoComDesconto(preco, percentagem) {
  const exato = (preco * (100 - percentagem)) / 100;
  return Math.max(1, preco >= 100 ? Math.round(exato / 10) * 10 : Math.round(exato));
}

/** Preço a cobrar agora por um produto da base de dados */
function precoAtual(produto, promos) {
  const promo = melhor(promos, produto);
  return promo ? precoComDesconto(produto.preco, promo.percentagem) : produto.preco;
}

/** Aplica a promoção a um produto já no formato da loja */
function aplicarNaLoja(produtoLoja, promos) {
  const promo = melhor(promos, produtoLoja);
  if (!promo) return produtoLoja;
  const original = produtoLoja.preco;
  return Object.assign(produtoLoja, {
    preco: precoComDesconto(original, promo.percentagem),
    precoAntigo: produtoLoja.precoAntigo && produtoLoja.precoAntigo > original ? produtoLoja.precoAntigo : original,
    promocao: { nome: promo.nome, percentagem: promo.percentagem, fim: promo.fim }
  });
}

/* ---------- Painel ---------- */
function validarDatas(d) {
  if (new Date(d.fim) <= new Date(d.inicio)) throw erros.pedidoInvalido("O fim tem de ser depois do início.");
  if (d.alvo === "categoria" && !d.categoriaId) throw erros.pedidoInvalido("Escolha a categoria.");
  if (d.alvo === "produtos" && !d.produtos.length) throw erros.pedidoInvalido("Escolha pelo menos um produto.");
}

async function listar() {
  const lista = await prisma.promocao.findMany({ orderBy: [{ fim: "desc" }] });
  return lista.map(paraApi);
}

async function criar(d) {
  validarDatas(d);
  return paraApi(await prisma.promocao.create({ data: paraBd(d) }));
}

async function atualizar(id, d) {
  validarDatas(d);
  const existe = await prisma.promocao.findUnique({ where: { id } });
  if (!existe) throw erros.naoEncontrado("Promoção não encontrada.");
  return paraApi(await prisma.promocao.update({ where: { id }, data: paraBd(d) }));
}

async function apagar(id) {
  await prisma.promocao.deleteMany({ where: { id } });
}

module.exports = { aDecorrer, melhor, precoAtual, aplicarNaLoja, listar, criar, atualizar, apagar };
