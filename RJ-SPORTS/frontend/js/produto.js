/* ==========================================================
   RJ SPORTS — Página de produto (produto.html?id=...)
   ========================================================== */

(function () {
  var alvo = document.getElementById("produto");
  if (!alvo) return;

  var e = RJS.escapar;
  var id = new URLSearchParams(location.search).get("id");
  var p = id ? RJS.obterProduto(id) : null;

  var ICONES = {
    dinheiro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
    camiao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.5"/><circle cx="17" cy="17.5" r="1.5"/></svg>',
    telefone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.8-1.3A9.4 9.4 0 1 0 12 2.5Zm0 17.1c-1.4 0-2.8-.4-4-1.1l-.3-.2-2.8.8.8-2.8-.2-.3A7.7 7.7 0 1 1 12 19.6Zm4.3-5.8c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4l-.7-1.8c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3 1 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.4-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1l-.4-.2Z"/></svg>'
  };

  /* ---------- Produto inexistente ---------- */
  if (!p) {
    alvo.innerHTML =
      '<div class="produto-vazio">' +
      "<h1>Produto não encontrado</h1>" +
      "<p>Este produto pode ter sido removido ou o endereço está incorreto.</p>" +
      '<a class="btn" href="loja.html">Ver todos os produtos</a></div>';
    document.title = "Produto não encontrado — RJ Sports";
    RJS.definirSeo({ noindex: true });
    return;
  }

  var categoria = RJS.obterCategoria(p.categoria);
  var temTamanhos = p.tamanhos && p.tamanhos.length > 0;
  var cores = (p.cores || []).filter(function (c) { return c && c.nome; });
  var temCores = cores.length > 0;
  var emPromo = p.precoAntigo && p.precoAntigo > p.preco;
  // com uma só cor, fica já escolhida
  var estado = { tamanho: "", cor: cores.length === 1 ? cores[0].nome : "", quantidade: 1 };

  document.title = p.nome + " — RJ Sports";
  RJS.definirSeo({
    caminho: "produto.html?id=" + encodeURIComponent(p.id),
    descricao: p.descricao ? RJS.resumoDescricao(p.descricao) : p.nome + " com pagamento na entrega em todo Moçambique."
  });

  /* "Para: Homem · Mulher" e, para criança, as idades */
  function htmlPublico() {
    var publicos = (p.publico || []).map(function (id) {
      var x = RJS.obterPublico(id);
      return x ? '<a href="loja.html?p=' + id + '">' + e(x.nome) + "</a>" : "";
    }).filter(Boolean);
    var idades = (p.idades || []).map(function (id) {
      var x = RJS.obterIdade(id);
      return x ? e(x.nome) : "";
    }).filter(Boolean);
    if (!publicos.length && !idades.length) return "";
    return (
      '<ul class="produto__publico">' +
      (publicos.length ? "<li><span>Para:</span> " + publicos.join(" · ") + "</li>" : "") +
      (idades.length ? "<li><span>Idades:</span> " + idades.join(", ") + "</li>" : "") +
      "</ul>"
    );
  }

  /* ---------- Desenhar ---------- */
  var etiquetas = "";
  if (emPromo) etiquetas += '<span class="etiqueta etiqueta--promo">-' + Math.round((1 - p.preco / p.precoAntigo) * 100) + "%</span>";
  if (p.novo) etiquetas += '<span class="etiqueta etiqueta--novo">Novo</span>';

  var coresHtml = temCores
    ? '<div class="produto__bloco">' +
      '  <div class="produto__rotulo"><span>Cor: <strong id="cor-escolhida">' + (estado.cor ? e(estado.cor) : "escolha uma") + "</strong></span></div>" +
      '  <div class="produto__cores" id="cores" role="radiogroup" aria-label="Cor">' +
      cores.map(function (c) {
        var amostra = /^#[0-9a-fA-F]{6}$/.test(c.hex || "") ? c.hex : "";
        return '<label class="chip-cor' + (amostra ? "" : " chip-cor--sem-amostra") + '" title="' + e(c.nome) + '">' +
          '<input type="radio" name="cor" value="' + e(c.nome) + '"' + (estado.cor === c.nome ? " checked" : "") + ">" +
          (amostra ? '<span class="chip-cor__amostra" data-hex="' + amostra + '"></span>' : "") +
          '<span class="chip-cor__nome">' + e(c.nome) + "</span></label>";
      }).join("") +
      "  </div>" +
      '  <p class="produto__erro" id="erro-cor" role="alert" hidden>Escolha uma cor para continuar.</p>' +
      "</div>"
    : "";

  var tamanhosHtml = temTamanhos
    ? '<div class="produto__bloco">' +
      '  <div class="produto__rotulo"><span>Tamanho: <strong id="tamanho-escolhido">escolha um</strong></span></div>' +
      '  <div class="produto__tamanhos" id="tamanhos" role="radiogroup" aria-label="Tamanho">' +
      p.tamanhos.map(function (t) {
        return '<label class="chip-tamanho"><input type="radio" name="tamanho" value="' + e(t) + '"><span>' + e(t) + "</span></label>";
      }).join("") +
      "  </div>" +
      '  <p class="produto__erro" id="erro-tamanho" role="alert" hidden>Escolha um tamanho para continuar.</p>' +
      "</div>"
    : "";

  /* ---------- Galeria de fotos ---------- */
  var fotos = (p.imagens && p.imagens.length ? p.imagens : [p.imagem]).filter(Boolean);
  var SETA = function (d) {
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="' +
      (d < 0 ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6") + '"/></svg>';
  };

  function htmlGaleria() {
    var slides = fotos.map(function (url, i) {
      return '<div class="galeria__slide"><img' + RJS.atributosImagem(url, "(max-width: 900px) 100vw, 50vw") +
        ' alt="' + e(p.nome) + (fotos.length > 1 ? " — foto " + (i + 1) + " de " + fotos.length : "") + '"' +
        (i === 0 ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"') + ' data-falha="remover"></div>';
    }).join("");
    var controlos = fotos.length > 1
      ? '<button type="button" class="galeria__seta galeria__seta--ant" data-galeria="-1" aria-label="Foto anterior">' + SETA(-1) + "</button>" +
        '<button type="button" class="galeria__seta galeria__seta--seg" data-galeria="1" aria-label="Foto seguinte">' + SETA(1) + "</button>" +
        '<span class="galeria__contador" id="galeria-contador" aria-live="polite">1 / ' + fotos.length + "</span>"
      : "";
    return '<div class="galeria__pista" id="galeria-pista" tabindex="0" role="group" aria-roledescription="galeria" aria-label="Fotos de ' + e(p.nome) + '">' +
      slides + "</div>" + controlos +
      (fotos.length ? '<button type="button" class="galeria__ampliar" data-ampliar aria-label="Ver as fotos em ecrã inteiro">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>' : "");
  }

  function htmlMiniaturas() {
    if (fotos.length < 2) return "";
    return '<div class="galeria__miniaturas" role="tablist" aria-label="Escolher foto">' + fotos.map(function (url, i) {
      return '<button type="button" class="galeria__miniatura' + (i === 0 ? " ativa" : "") + '" data-ir="' + i + '" role="tab" aria-selected="' + (i === 0) +
        '" aria-label="Ver foto ' + (i + 1) + '"><img' + RJS.atributosImagem(url, "72px") + ' alt="" loading="lazy" decoding="async" data-falha="esconder"></button>';
    }).join("") + "</div>";
  }

  alvo.innerHTML =
    '<nav class="migalhas" aria-label="Caminho">' +
    '  <a href="index.html">Início</a><span aria-hidden="true">/</span>' +
    '  <a href="loja.html">Loja</a><span aria-hidden="true">/</span>' +
    (categoria ? '<a href="loja.html?c=' + categoria.id + '">' + e(categoria.nome) + '</a><span aria-hidden="true">/</span>' : "") +
    "  <span>" + e(p.nome) + "</span>" +
    "</nav>" +

    '<div class="produto">' +
    '  <div class="produto__media">' +
    '    <div class="produto__imagem" id="imagem-produto">' +
    '      <span class="cartao-produto__marcador" aria-hidden="true">' + e(RJS.iniciais(p.nome)) + "</span>" +
    htmlGaleria() +
    '      <div class="cartao-produto__etiquetas">' + etiquetas + "</div>" +
    "    </div>" +
    htmlMiniaturas() +
    "  </div>" +

    '  <div class="produto__info">' +
    (categoria ? '<a class="produto__categoria" href="loja.html?c=' + categoria.id + '">' + e(categoria.nome) + "</a>" : "") +
    '    <div class="produto__titulo"><h1>' + e(p.nome) + "</h1>" + RJS.botaoFavorito(p, "favorito--produto") + "</div>" +
    (p.avaliacao && p.avaliacao.total
      ? '<a class="produto__avaliacao" href="#avaliacoes">' + RJS.htmlEstrelas(p.avaliacao.media) +
        "<strong>" + RJS.formatarMedia(p.avaliacao.media) + "</strong>" +
        "<span>(" + p.avaliacao.total + (p.avaliacao.total === 1 ? " avaliação" : " avaliações") + ")</span></a>"
      : "") +
    htmlPublico() +
    '    <div class="preco produto__preco' + (emPromo ? " preco--promo" : "") + '">' +
    '      <span class="preco__atual">' + RJS.formatarPreco(p.preco) + "</span>" +
    (emPromo ? '<span class="preco__antigo">' + RJS.formatarPreco(p.precoAntigo) + "</span>" : "") +
    "    </div>" +
    (p.promocao && new Date(p.promocao.fim) > new Date()
      ? '<p class="produto__prazo">' + RJS.iconeRelogio + "<span>Promoção −" + p.promocao.percentagem + "% termina em <strong data-fim-promo=\"" +
        e(p.promocao.fim) + '">' + RJS.contagemPromo(p.promocao.fim) + "</strong></span></p>"
      : "") +
    '    <p class="produto__nota-pagamento">' + ICONES.dinheiro + " Paga apenas quando receber. Taxa de entrega confirmada por telefone.</p>" +
    // ao lado do preço só o 1.º parágrafo; o texto completo fica em "Descrição"
    (p.descricao ? '<p class="produto__resumo">' + e(RJS.resumoDescricao(p.descricao)) + "</p>" : "") +
    coresHtml +
    tamanhosHtml +

    '    <div class="produto__bloco">' +
    '      <div class="produto__compra">' +
    '        <div class="quantidade" aria-label="Quantidade">' +
    '          <button type="button" data-qtd="-1" aria-label="Diminuir quantidade">−</button>' +
    '          <span id="quantidade">1</span>' +
    '          <button type="button" data-qtd="1" aria-label="Aumentar quantidade">+</button>' +
    "        </div>" +
    '        <button class="btn btn--destaque" id="adicionar">Adicionar ao carrinho</button>' +
    "      </div>" +
    '      <div class="produto__botoes">' +
    '        <button class="btn btn--contorno btn--bloco" id="encomendar">Encomendar já</button>' +
    '        <a class="btn btn--whatsapp btn--bloco" id="whatsapp" target="_blank" rel="noopener">' + ICONES.whatsapp + " Encomendar pelo WhatsApp</a>" +
    "      </div>" +
    "    </div>" +

    '    <ul class="produto__garantias">' +
    "      <li>" + ICONES.dinheiro + "<div><strong>Pagamento na entrega</strong><span>Em numerário ou M-Pesa / e-Mola, quando receber.</span></div></li>" +
    "      <li>" + ICONES.camiao + "<div><strong>Entregas em todo Moçambique</strong><span>Enviamos para todas as províncias.</span></div></li>" +
    "      <li>" + ICONES.telefone + "<div><strong>Confirmação por telefone</strong><span>Ligamos para confirmar a encomenda antes de enviar.</span></div></li>" +
    "    </ul>" +

    '    <div class="acordeao">' +
    "      <details open><summary>Descrição</summary>" +
    '        <div class="acordeao__corpo descricao">' + (p.descricao ? RJS.formatarDescricao(p.descricao) : "<p>Sem descrição.</p>") + "</div></details>" +
    "      <details><summary>Entrega e pagamento</summary>" +
    '        <div class="acordeao__corpo"><ul>' +
    "          <li>Depois de encomendar, ligamos para confirmar os dados e a taxa de entrega.</li>" +
    "          <li>O prazo de entrega depende da sua província e é indicado na confirmação.</li>" +
    "          <li>Paga apenas no momento em que recebe o produto.</li>" +
    "        </ul></div></details>" +
    "    </div>" +
    "  </div>" +
    "</div>" +

    // Barra de compra fixa (só telemóvel)
    '<div class="barra-compra" id="barra-compra">' +
    '  <div class="barra-compra__info">' +
    '    <div class="barra-compra__nome">' + e(p.nome) + "</div>" +
    '    <div class="barra-compra__preco">' + RJS.formatarPreco(p.preco) + "</div>" +
    "  </div>" +
    '  <button class="btn btn--destaque" id="adicionar-barra">Adicionar</button>' +
    "</div>";

  /* ---------- Lógica ---------- */
  var elQtd = document.getElementById("quantidade");
  var elErro = document.getElementById("erro-tamanho");
  var elTamanhos = document.getElementById("tamanhos");
  var elWhats = document.getElementById("whatsapp");

  function atualizarWhatsapp() {
    var linhas = [
      "Olá RJ Sports! Quero encomendar:",
      "• " + p.nome + (estado.tamanho || estado.cor ? " (" + RJS.textoVariante(estado.tamanho, estado.cor, true) + ")" : ""),
      "• Quantidade: " + estado.quantidade,
      "• Preço: " + RJS.formatarPreco(p.preco * estado.quantidade),
      location.href
    ];
    elWhats.href = "https://wa.me/" + RJS.loja.whatsapp + "?text=" + encodeURIComponent(linhas.join("\n"));
  }

  function validarTamanho() {
    if (!temTamanhos || estado.tamanho) return true;
    elErro.hidden = false;
    elTamanhos.classList.remove("abanar");
    void elTamanhos.offsetWidth; // reinicia a animação
    elTamanhos.classList.add("abanar");
    elTamanhos.scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  }

  function validarCor() {
    if (!temCores || estado.cor) return true;
    var elCores = document.getElementById("cores");
    document.getElementById("erro-cor").hidden = false;
    elCores.classList.remove("abanar");
    void elCores.offsetWidth; // reinicia a animação
    elCores.classList.add("abanar");
    elCores.scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  }

  function adicionar() {
    if (!validarCor() || !validarTamanho()) return false;
    RJS.carrinho.adicionar(p.id, estado.quantidade, estado.tamanho, estado.cor);
    return true;
  }

  var elCoresEscolha = document.getElementById("cores");
  if (elCoresEscolha) {
    // amostras de cor: a cor vem de data-hex (sem estilos embutidos no HTML)
    elCoresEscolha.querySelectorAll(".chip-cor__amostra[data-hex]").forEach(function (s) {
      s.style.background = s.getAttribute("data-hex");
    });
    elCoresEscolha.addEventListener("change", function (ev) {
      estado.cor = ev.target.value;
      document.getElementById("cor-escolhida").textContent = estado.cor;
      document.getElementById("erro-cor").hidden = true;
      atualizarWhatsapp();
    });
  }

  if (elTamanhos) {
    elTamanhos.addEventListener("change", function (ev) {
      estado.tamanho = ev.target.value;
      document.getElementById("tamanho-escolhido").textContent = estado.tamanho;
      elErro.hidden = true;
      atualizarWhatsapp();
    });
  }

  alvo.addEventListener("click", function (ev) {
    var botaoQtd = ev.target.closest("[data-qtd]");
    if (botaoQtd) {
      estado.quantidade = Math.min(20, Math.max(1, estado.quantidade + Number(botaoQtd.getAttribute("data-qtd"))));
      elQtd.textContent = estado.quantidade;
      atualizarWhatsapp();
    }
  });

  document.getElementById("adicionar").addEventListener("click", function () {
    if (adicionar()) RJS.abrirCarrinho();
  });

  document.getElementById("adicionar-barra").addEventListener("click", function () {
    if (adicionar()) RJS.abrirCarrinho();
  });

  document.getElementById("encomendar").addEventListener("click", function () {
    if (adicionar()) location.href = "checkout.html";
  });

  elWhats.addEventListener("click", function (ev) {
    if (!validarCor() || !validarTamanho()) ev.preventDefault();
  });

  atualizarWhatsapp();

  /* ---------- Galeria: deslizar, setas, miniaturas, teclado ---------- */
  var caixaImagem = document.getElementById("imagem-produto");
  var pista = document.getElementById("galeria-pista");

  function fotoAtual(el) {
    return el.clientWidth ? Math.round(el.scrollLeft / el.clientWidth) : 0;
  }
  function irPara(el, i, suave) {
    var total = el.children.length;
    i = Math.max(0, Math.min(total - 1, i));
    el.scrollTo({ left: i * el.clientWidth, behavior: suave === false ? "auto" : "smooth" });
  }
  function marcarAtual() {
    var i = fotoAtual(pista);
    var contador = document.getElementById("galeria-contador");
    if (contador) contador.textContent = (i + 1) + " / " + fotos.length;
    document.querySelectorAll(".galeria__miniatura").forEach(function (m, k) {
      m.classList.toggle("ativa", k === i);
      m.setAttribute("aria-selected", String(k === i));
    });
    var ant = caixaImagem.querySelector(".galeria__seta--ant");
    var seg = caixaImagem.querySelector(".galeria__seta--seg");
    if (ant) ant.disabled = i === 0;
    if (seg) seg.disabled = i === fotos.length - 1;
  }
  var pedidoMarcar = null;
  pista.addEventListener("scroll", function () {
    if (pedidoMarcar) return;
    pedidoMarcar = requestAnimationFrame(function () { pedidoMarcar = null; marcarAtual(); });
  }, { passive: true });
  pista.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
      ev.preventDefault();
      irPara(pista, fotoAtual(pista) + (ev.key === "ArrowRight" ? 1 : -1));
    } else if (ev.key === "Enter") {
      abrirEcraInteiro(fotoAtual(pista));
    }
  });
  document.querySelector(".produto__media").addEventListener("click", function (ev) {
    var seta = ev.target.closest("[data-galeria]");
    var mini = ev.target.closest("[data-ir]");
    if (seta) irPara(pista, fotoAtual(pista) + Number(seta.getAttribute("data-galeria")));
    else if (mini) irPara(pista, Number(mini.getAttribute("data-ir")));
    else if (ev.target.closest("[data-ampliar]") || ev.target.closest(".galeria__slide")) abrirEcraInteiro(fotoAtual(pista));
  });
  marcarAtual();

  /* ---------- Ecrã inteiro ---------- */
  function abrirEcraInteiro(inicio) {
    if (!fotos.length) return;
    var antes = document.activeElement;
    var ecra = document.createElement("div");
    ecra.className = "galeria-ecra";
    ecra.setAttribute("role", "dialog");
    ecra.setAttribute("aria-modal", "true");
    ecra.setAttribute("aria-label", "Fotos de " + p.nome);
    ecra.innerHTML =
      '<div class="galeria-ecra__pista">' + fotos.map(function (url, i) {
        return '<div class="galeria-ecra__slide"><img' + RJS.atributosImagem(url, "100vw") + ' alt="' + e(p.nome) + " — foto " + (i + 1) + '" decoding="async"></div>';
      }).join("") + "</div>" +
      '<button type="button" class="galeria-ecra__fechar" data-fechar aria-label="Fechar">' +
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      (fotos.length > 1
        ? '<button type="button" class="galeria__seta galeria__seta--ant" data-passo="-1" aria-label="Foto anterior">' + SETA(-1) + "</button>" +
          '<button type="button" class="galeria__seta galeria__seta--seg" data-passo="1" aria-label="Foto seguinte">' + SETA(1) + "</button>" +
          '<span class="galeria__contador galeria-ecra__contador"></span>'
        : "");
    document.body.appendChild(ecra);
    document.body.classList.add("sem-rolar");
    var pistaEcra = ecra.querySelector(".galeria-ecra__pista");
    var contadorEcra = ecra.querySelector(".galeria-ecra__contador");
    function marcarEcra() {
      if (contadorEcra) contadorEcra.textContent = (fotoAtual(pistaEcra) + 1) + " / " + fotos.length;
    }
    pistaEcra.addEventListener("scroll", marcarEcra, { passive: true });
    irPara(pistaEcra, inicio, false);
    marcarEcra();

    function fechar() {
      irPara(pista, fotoAtual(pistaEcra), false);
      document.removeEventListener("keydown", teclas);
      document.body.classList.remove("sem-rolar");
      ecra.remove();
      if (antes && antes.focus) antes.focus({ preventScroll: true });
    }
    function teclas(ev) {
      if (ev.key === "Escape") fechar();
      else if (ev.key === "ArrowLeft") irPara(pistaEcra, fotoAtual(pistaEcra) - 1);
      else if (ev.key === "ArrowRight") irPara(pistaEcra, fotoAtual(pistaEcra) + 1);
      else if (ev.key === "Tab") {
        // o foco fica dentro do ecrã inteiro
        var botoes = ecra.querySelectorAll("button");
        var primeiro = botoes[0], ultimo = botoes[botoes.length - 1];
        if (ev.shiftKey && document.activeElement === primeiro) { ev.preventDefault(); ultimo.focus(); }
        else if (!ev.shiftKey && document.activeElement === ultimo) { ev.preventDefault(); primeiro.focus(); }
      }
    }
    document.addEventListener("keydown", teclas);
    ecra.addEventListener("click", function (ev) {
      var passo = ev.target.closest("[data-passo]");
      if (passo) irPara(pistaEcra, fotoAtual(pistaEcra) + Number(passo.getAttribute("data-passo")));
      else if (ev.target.closest("[data-fechar]") || !ev.target.closest("img")) fechar();
    });
    ecra.querySelector("[data-fechar]").focus();
  }

  /* Zoom da foto visível ao passar o rato (só em ecrãs com rato) */
  if (window.matchMedia("(hover: hover) and (min-width: 901px)").matches) {
    caixaImagem.addEventListener("mousemove", function (ev) {
      if (ev.target.closest("button")) return caixaImagem.classList.remove("zoom");
      var slide = pista.children[fotoAtual(pista)];
      var img = slide && slide.querySelector("img");
      if (!img) return;
      var r = caixaImagem.getBoundingClientRect();
      img.style.transformOrigin = ((ev.clientX - r.left) / r.width) * 100 + "% " + ((ev.clientY - r.top) / r.height) * 100 + "%";
      caixaImagem.classList.add("zoom");
    });
    caixaImagem.addEventListener("mouseleave", function () {
      caixaImagem.classList.remove("zoom");
    });
  }

  /* Barra fixa no telemóvel: aparece quando o botão principal sai do ecrã */
  var barra = document.getElementById("barra-compra");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entradas) {
      var e0 = entradas[0];
      barra.classList.toggle("visivel", !e0.isIntersecting && e0.boundingClientRect.top < 0);
    }).observe(document.getElementById("adicionar"));
  }

  /* ---------- Relacionados ---------- */
  var mesmos = RJS.produtos.filter(function (x) { return x.id !== p.id && x.categoria === p.categoria; });
  var outros = RJS.produtos.filter(function (x) { return x.id !== p.id && x.categoria !== p.categoria; });
  var relacionados = mesmos.concat(outros).slice(0, 4);

  /* ---------- Avaliações (só com o servidor) ---------- */
  var caixaAval = document.getElementById("avaliacoes");
  if (caixaAval && RJS.modoApi) {
    RJS.api("/produtos/" + encodeURIComponent(p.id) + "/avaliacoes").then(function (lista) {
      if (!lista || !lista.length) return;
      var media = lista.reduce(function (s, a) { return s + a.estrelas; }, 0) / lista.length;
      var contagem = [5, 4, 3, 2, 1].map(function (n) {
        var q = lista.filter(function (a) { return a.estrelas === n; }).length;
        return '<div class="avaliacoes__barra"><span>' + n + " ★</span>" +
          '<span class="avaliacoes__trilho"><span class="avaliacoes__cheio" data-largura="' + Math.round((q / lista.length) * 100) + '"></span></span>' +
          "<span>" + q + "</span></div>";
      }).join("");
      document.getElementById("avaliacoes-resumo").innerHTML =
        '<div class="avaliacoes__media"><strong>' + RJS.formatarMedia(media) + "</strong>" + RJS.htmlEstrelas(media) +
        "<span>" + lista.length + (lista.length === 1 ? " avaliação" : " avaliações") + " de clientes que receberam o produto</span></div>" +
        '<div class="avaliacoes__barras">' + contagem + "</div>";
      document.getElementById("avaliacoes-lista").innerHTML = lista.map(function (a) {
        return '<article class="avaliacao">' +
          '<div class="avaliacao__topo">' + RJS.htmlEstrelas(a.estrelas) +
          '<span class="visualmente-oculto">' + a.estrelas + " de 5 estrelas</span>" +
          "<strong>" + e(a.nome) + "</strong>" +
          '<span class="avaliacao__verificada">✓ Compra verificada</span>' +
          '<time datetime="' + e(a.data) + '">' + new Date(a.data).toLocaleDateString("pt-PT", { day: "numeric", month: "short", year: "numeric" }) + "</time></div>" +
          (a.comentario ? "<p>" + e(a.comentario) + "</p>" : "") +
          "</article>";
      }).join("");
      caixaAval.querySelectorAll(".avaliacoes__cheio[data-largura]").forEach(function (s) { s.style.width = s.getAttribute("data-largura") + "%"; });
      RJS.pintarEstrelas(caixaAval);
      caixaAval.hidden = false;
    }).catch(function () { /* sem avaliações: a secção fica escondida */ });
  }
  if (relacionados.length) {
    document.getElementById("grelha-relacionados").innerHTML = relacionados.map(RJS.cartaoProduto).join("");
    document.getElementById("relacionados").hidden = false;
  }
})();
