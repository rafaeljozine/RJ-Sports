/* ==========================================================
   Tarefas agendadas (Vercel Cron — ver "crons" no vercel.json)
   GET /api/cron/relatorio-semanal  → relatório no Telegram
   O Vercel envia "Authorization: Bearer <CRON_SECRET>".
   Sem CRON_SECRET definido, a rota fica desligada.
   ========================================================== */

const router = require("express").Router();
const crypto = require("crypto");
const env = require("../config/env");
const { assincrono } = require("../utils/erros");

function autorizado(req) {
  if (!env.cronSegredo) return false;
  const esperado = Buffer.from("Bearer " + env.cronSegredo);
  const recebido = Buffer.from(String(req.get("authorization") || ""));
  return recebido.length === esperado.length && crypto.timingSafeEqual(recebido, esperado);
}

router.get("/cron/relatorio-semanal", assincrono(async (req, res) => {
  if (!autorizado(req)) return res.status(401).json({ erro: "Não autorizado." });
  const telegram = require("../services/telegramService").estado();
  if (!telegram.token || !telegram.chat) return res.json({ ok: false, motivo: "Telegram não configurado." });
  await require("../services/relatorioService").enviar();
  res.json({ ok: true });
}));

module.exports = router;
