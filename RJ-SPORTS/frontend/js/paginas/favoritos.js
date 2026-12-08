/* ==========================================================
   RJ SPORTS — página Favoritos
   Mostra os produtos guardados com ♡ (só neste dispositivo).
   ========================================================== */

(function () {
  var grelha = document.getElementById("grelha-favoritos");
  if (!grelha) return;

  function desenhar() {
    var lista = RJS.favoritos.lista().map(RJS.obterProduto).filter(Boolean);
    if (!lista.length) {
      grelha.innerHTML =
        '<div class="loja-vazia" style="grid-column:1/-1">' +
        "<h2>Ainda não tem favoritos</h2>" +
        "<p>Toque no ♡ de um produto para o guardar aqui e encontrá-lo mais tarde.</p>" +
        '<a class="btn btn--destaque" href="loja.html">Ver a loja</a></div>';
      return;
    }
    grelha.innerHTML = lista.map(RJS.cartaoProduto).join("");
  }

  // ao tirar um favorito nesta página, o cartão desaparece
  document.addEventListener("favoritos:atualizado", desenhar);
  desenhar();
})();
