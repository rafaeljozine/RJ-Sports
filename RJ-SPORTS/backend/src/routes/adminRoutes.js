/* ==========================================================
   Painel: dados, configuração da loja, fotos, cópia de segurança
   ========================================================== */

const express = require("express");
const router = express.Router();
const c = require("../controllers/adminController");
const { exigirAdmin } = require("../middlewares/authMiddleware");
const upload = require("../middlewares/uploadMiddleware");
const validar = require("../validators/validar");
const v = require("../validators/esquemas");

router.get("/admin/dados.js", c.dadosScript);
router.get("/admin/dados", exigirAdmin, c.dados);
router.get("/admin/loja", exigirAdmin, c.loja);
router.put("/admin/loja", exigirAdmin, validar(v.loja), c.guardarLoja);
router.post("/admin/uploads", exigirAdmin, upload.single("foto"), c.upload);
router.post("/admin/importar", exigirAdmin, express.json({ limit: "60mb" }), c.importar);

/* ---------- Avisos no Telegram ---------- */
const telegram = require("../services/telegramService");
const { assincrono, erros } = require("../utils/erros");

// estado da ligação; sem TELEGRAM_CHAT_ID mostra as conversas que escreveram ao bot
router.get("/admin/telegram", exigirAdmin, assincrono(async (req, res) => {
  const estado = telegram.estado();
  estado.relatorioAutomatico = !!require("../config/env").cronSegredo;
  if (estado.token && !estado.chat) {
    try {
      estado.conversas = await telegram.conversas();
    } catch (err) {
      estado.erro = err.message;
    }
  }
  res.json(estado);
}));

router.post("/admin/telegram/teste", exigirAdmin, assincrono(async (req, res) => {
  const estado = telegram.estado();
  if (!estado.token || !estado.chat) throw erros.pedidoInvalido("Falta configurar TELEGRAM_BOT_TOKEN e TELEGRAM_CHAT_ID no servidor.");
  try {
    await telegram.enviar("✅ <b>RJ Sports</b>\nOs avisos de novas encomendas vão chegar a esta conversa.");
  } catch (err) {
    throw erros.pedidoInvalido("O Telegram não aceitou a mensagem: " + err.message);
  }
  res.json({ ok: true });
}));

// relatório da semana, enviado já (o automático vai à segunda de manhã)
router.post("/admin/telegram/relatorio", exigirAdmin, assincrono(async (req, res) => {
  const estado = telegram.estado();
  if (!estado.token || !estado.chat) throw erros.pedidoInvalido("Falta configurar TELEGRAM_BOT_TOKEN e TELEGRAM_CHAT_ID no servidor.");
  try {
    await require("../services/relatorioService").enviar();
  } catch (err) {
    throw erros.pedidoInvalido("O Telegram não aceitou o relatório: " + err.message);
  }
  res.json({ ok: true });
}));

module.exports = router;
