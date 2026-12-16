/* ==========================================================
   RJ SPORTS — Meta Pixel
   Carregar DEPOIS de js/main.js, em todas as páginas da loja
   (não colocar no painel nem em acompanhar.html, que tem o
   número da encomenda no endereço).

   Eventos: PageView, ViewContent, AddToCart, InitiateCheckout,
            Purchase e Contact (clique no WhatsApp).
   Este código não envia nome, telefone nem morada do cliente.
   ========================================================== */

(function () {
  var PIXEL_ID = "1855072715242891";
  var MOEDA = "MZN";

  // Só mede na loja verdadeira (não em localhost nem nas pré-visualizações)
  if (!/(^|\.)rjsports\.co\.mz$/.test(location.hostname)) return;

  /* ---------- Código base da Meta ---------- */
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0";
    n.queue = []; t = b.createElement(e); t.async = !0;
    t.src = v; s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

  // Desliga a recolha automática de cliques e textos da página:
  // só seguem os eventos definidos neste ficheiro.
  fbq("set", "autoConfig", false, PIXEL_ID);
  fbq("init", PIXEL_ID);
  fbq("track", "PageView");

  if (!window.RJS || !RJS.carrinho || !RJS.obterProduto) return;

  var pagina = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "");

  function dadosProduto(p, quantidade) {
    return {
      content_type: "product",
      content_ids: [p.id],
      content_name: p.nome,
      content_category: p.categoria,
      contents: [{ id: p.id, quantity: quantidade }],
      value: p.preco * quantidade,
      currency: MOEDA
    };
  }

  function dadosItens(itens, total) {
    return {
      content_type: "product",
      content_ids: itens.map(function (i) { return i.id; }),
      contents: itens.map(function (i) { return { id: i.id, quantity: i.quantidade }; }),
      num_items: itens.reduce(function (s, i) { return s + i.quantidade; }, 0),
      value: total,
      currency: MOEDA
    };
  }

  /* ---------- Ver produto ---------- */
  var produtoAtual = pagina === "produto"
    ? RJS.obterProduto(new URLSearchParams(location.search).get("id"))
    : null;
  if (produtoAtual) fbq("track", "ViewContent", dadosProduto(produtoAtual, 1));

  /* ---------- Adicionar ao carrinho (qualquer botão da loja) ---------- */
  var adicionarOriginal = RJS.carrinho.adicionar;
  RJS.carrinho.adicionar = function (id, quantidade) {
    var resultado = adicionarOriginal.apply(this, arguments);
    var p = RJS.obterProduto(id);
    if (p) fbq("track", "AddToCart", dadosProduto(p, quantidade || 1));
    return resultado;
  };

  /* ---------- Abrir o checkout com artigos ---------- */
  if (pagina === "checkout" && RJS.carrinho.linhas().length) {
    fbq("track", "InitiateCheckout", dadosItens(RJS.carrinho.linhas(), RJS.carrinho.total()));
  }

  /* ---------- Encomenda registada (disparado por js/checkout.js) ---------- */
  document.addEventListener("encomenda:registada", function (ev) {
    var enc = ev.detail;
    // eventID com o número da encomenda, para permitir eliminar duplicados
    fbq("track", "Purchase", dadosItens(enc.itens, enc.total), { eventID: enc.numero });
  });

  /* ---------- Clique no WhatsApp ---------- */
  document.addEventListener("click", function (ev) {
    var link = ev.target.closest && ev.target.closest('a[href*="wa.me/"]');
    if (!link) return;
    if (ev.defaultPrevented) return;             // faltava escolher tamanho ou cor
    if (link.closest(".confirmacao")) return;    // já contou como Purchase
    fbq("track", "Contact", produtoAtual
      ? { content_ids: [produtoAtual.id], content_name: produtoAtual.nome }
      : {});
  });
})();
