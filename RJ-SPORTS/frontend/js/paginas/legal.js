/* ==========================================================
   RJ SPORTS — termos.html, privacidade.html, trocas.html
   Preenche o WhatsApp e a localização com os dados da loja
   (Painel → Configurações), para os textos estarem sempre certos.
   ========================================================== */

(function () {
  var l = RJS.loja || {};
  document.querySelectorAll('[data-loja="whatsapp"]').forEach(function (a) {
    if (!l.whatsapp) return;
    a.href = "https://wa.me/" + l.whatsapp;
    a.target = "_blank";
    a.rel = "noopener";
  });
  document.querySelectorAll('[data-loja="cidade"]').forEach(function (s) {
    if (l.cidade) s.textContent = l.cidade;
  });
})();
