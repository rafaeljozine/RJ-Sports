/* ==========================================================
   Carrinhos abandonados
   O checkout só envia o carrinho se o cliente marcar a
   autorização de contacto. Fica um por telefone (o mais
   recente); é apagado quando o cliente encomenda, quando ele
   retira a autorização, ou ao fim de 30 dias.
   Os preços e nomes vêm sempre da base de dados.
   ========================================================== */

const prisma = require("../config/database");
const { erros } = require("../utils/erros");
const { normalizarTelefone, formatarTelefone, lista } = require("../utils/formatos");

const DIAS_GUARDAR = 30;

async function limparAntigos() {
  const limite = new Date(Date.now() - DIAS_GUARDAR * 24 * 3600 * 1000);
  await prisma.carrinhoAbandonado.deleteMany({ where: { atualizadoEm: { lt: limite } } });
}

async function guardar(dados) {
  const telefone = normalizarTelefone(dados.telefone);
  if (!telefone) throw erros.pedidoInvalido("Número de telefone inválido.");

  const ids = [...new Set(dados.itens.map((i) => i.id))];
  const produtos = await prisma.produto.findMany({ where: { id: { in: ids }, ativo: true } });
  const porId = Object.fromEntries(produtos.map((p) => [p.id, p]));
  const promocoes = require("./promocaoService");
  const promos = await promocoes.aDecorrer();
  const itens = dados.itens.filter((i) => porId[i.id]).map((i) => ({
    id: i.id,
    nome: porId[i.id].nome,
    tamanho: i.tamanho || "",
    cor: i.cor || "",
    quantidade: i.quantidade,
    preco: promocoes.precoAtual(porId[i.id], promos)
  }));
  if (!itens.length) return { ok: true };
  const total = itens.reduce((s, i) => s + i.preco * i.quantidade, 0);

  const agora = new Date();
  await prisma.carrinhoAbandonado.upsert({
    where: { telefone },
    update: { nome: dados.nome, itens: JSON.stringify(itens), total, atualizadoEm: agora, estado: "aberto" },
    create: { telefone, nome: dados.nome, itens: JSON.stringify(itens), total, atualizadoEm: agora }
  });
  if (Math.random() < 0.05) limparAntigos().catch(() => {});
  return { ok: true };
}

/** Cliente retirou a autorização, ou encomendou */
async function remover(telefoneQualquer) {
  const telefone = normalizarTelefone(telefoneQualquer);
  if (telefone) await prisma.carrinhoAbandonado.deleteMany({ where: { telefone } });
}

/* ---------- Painel ---------- */
async function listar() {
  await limparAntigos();
  const linhas = await prisma.carrinhoAbandonado.findMany({ orderBy: { atualizadoEm: "desc" } });
  return linhas.map((c) => ({
    telefone: formatarTelefone(c.telefone),
    chave: c.telefone,
    nome: c.nome,
    itens: lista(c.itens),
    total: c.total,
    estado: c.estado,
    atualizadoEm: c.atualizadoEm.toISOString()
  }));
}

async function marcar(chave, estado) {
  const c = await prisma.carrinhoAbandonado.update({ where: { telefone: chave }, data: { estado } }).catch(() => null);
  if (!c) throw erros.naoEncontrado("Carrinho não encontrado.");
  return { ok: true };
}

async function apagar(chave) {
  await prisma.carrinhoAbandonado.deleteMany({ where: { telefone: chave } });
}

module.exports = { guardar, remover, listar, marcar, apagar };
