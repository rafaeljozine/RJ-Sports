/* ==========================================================
   Avaliações e carrinhos abandonados
   Loja:   GET  /api/produtos/:id/avaliacoes
           POST /api/avaliacoes              (cliente com encomenda entregue)
           POST /api/carrinhos               (só com autorização do cliente)
           POST /api/carrinhos/remover       (o cliente retirou a autorização)
   Painel: GET/PUT/DELETE /api/admin/avaliacoes[/:id]
           GET/PUT/DELETE /api/admin/carrinhos[/:chave]
   ========================================================== */

const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const { assincrono } = require("../utils/erros");
const { exigirAdmin } = require("../middlewares/authMiddleware");
const { exigirHumano } = require("../middlewares/protecaoMiddleware");
const LimiteStore = require("../utils/limiteStore");
const validar = require("../validators/validar");
const v = require("../validators/esquemas");
const avaliacoes = require("../services/avaliacaoService");
const carrinhos = require("../services/carrinhoService");

const limite = (nome, maximo, minutos) => rateLimit({
  windowMs: minutos * 60 * 1000,
  limit: maximo,
  store: new LimiteStore(nome),
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { erro: "Demasiados pedidos. Aguarde um pouco e tente novamente." }
});

/* ---------- Loja ---------- */
router.get("/produtos/:id/avaliacoes", assincrono(async (req, res) => {
  res.set("Cache-Control", "no-cache");
  res.json(await avaliacoes.listarProduto(req.params.id));
}));

router.post("/avaliacoes", limite("avaliacao", 10, 60), exigirHumano(2), validar(v.avaliacao), assincrono(async (req, res) => {
  res.status(201).json(await avaliacoes.criar(req.body));
}));

router.post("/carrinhos", limite("carrinho", 30, 15), exigirHumano(2), validar(v.carrinho), assincrono(async (req, res) => {
  res.json(await carrinhos.guardar(req.body));
}));

router.post("/carrinhos/remover", limite("carrinho-remover", 30, 15), exigirHumano(1), validar(v.carrinhoRemover), assincrono(async (req, res) => {
  await carrinhos.remover(req.body.telefone);
  res.status(204).end();
}));

/* ---------- Painel ---------- */
router.get("/admin/avaliacoes", exigirAdmin, assincrono(async (req, res) => {
  res.json(await avaliacoes.listarTodas());
}));
router.put("/admin/avaliacoes/:id", exigirAdmin, validar(v.visibilidade), assincrono(async (req, res) => {
  res.json(await avaliacoes.mudarVisibilidade(Number(req.params.id), req.body.visivel));
}));
router.delete("/admin/avaliacoes/:id", exigirAdmin, assincrono(async (req, res) => {
  await avaliacoes.apagar(Number(req.params.id));
  res.status(204).end();
}));

router.get("/admin/carrinhos", exigirAdmin, assincrono(async (req, res) => {
  res.json(await carrinhos.listar());
}));
router.put("/admin/carrinhos/:chave", exigirAdmin, validar(v.estadoCarrinho), assincrono(async (req, res) => {
  res.json(await carrinhos.marcar(req.params.chave, req.body.estado));
}));
router.delete("/admin/carrinhos/:chave", exigirAdmin, assincrono(async (req, res) => {
  await carrinhos.apagar(req.params.chave);
  res.status(204).end();
}));

module.exports = router;
