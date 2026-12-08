/* ==========================================================
   Promoções com prazo — /api/admin/promocoes[/:id]
   (a loja vê-as já aplicadas no /api/catalogo)
   ========================================================== */

const router = require("express").Router();
const { assincrono, erros } = require("../utils/erros");
const { exigirAdmin } = require("../middlewares/authMiddleware");
const validar = require("../validators/validar");
const v = require("../validators/esquemas");
const promocoes = require("../services/promocaoService");

const idNumero = (req) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw erros.naoEncontrado("Promoção não encontrada.");
  return id;
};

router.get("/admin/promocoes", exigirAdmin, assincrono(async (req, res) => {
  res.json(await promocoes.listar());
}));
router.post("/admin/promocoes", exigirAdmin, validar(v.promocao), assincrono(async (req, res) => {
  res.status(201).json(await promocoes.criar(req.body));
}));
router.put("/admin/promocoes/:id", exigirAdmin, validar(v.promocao), assincrono(async (req, res) => {
  res.json(await promocoes.atualizar(idNumero(req), req.body));
}));
router.delete("/admin/promocoes/:id", exigirAdmin, assincrono(async (req, res) => {
  await promocoes.apagar(idNumero(req));
  res.status(204).end();
}));

module.exports = router;
