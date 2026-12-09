/* ==========================================================
   RJ SPORTS — Catálogo (dados provisórios)
   Enquanto o backend não existe, os produtos vivem aqui.
   Mais tarde esta lista será obtida da API (/api/produtos).
   ========================================================== */

window.RJS = window.RJS || {};

RJS.categorias = [
  { id: "futebol", nome: "Futebol", descricao: "Camisolas, chuteiras e bolas" },
  { id: "corrida", nome: "Corrida", descricao: "Ténis e roupa técnica" },
  { id: "ginasio", nome: "Ginásio", descricao: "Treino e musculação" },
  { id: "acessorios", nome: "Acessórios", descricao: "Mochilas, garrafas e mais" }
];

/* Para quem é o produto (filtro "Para") */
RJS.publicos = [
  { id: "homem", nome: "Homem", descricao: "Equipamento para treinar e jogar" },
  { id: "mulher", nome: "Mulher", descricao: "Conforto e estilo em movimento" },
  { id: "crianca", nome: "Criança", descricao: "Para os mais novos brilharem" }
];

/* Faixas de idade (só para produtos de criança) */
RJS.idades = [
  { id: "3-5", nome: "3–5 anos" },
  { id: "6-8", nome: "6–8 anos" },
  { id: "9-12", nome: "9–12 anos" },
  { id: "13-16", nome: "13–16 anos" }
];

/*
  Campos de cada produto:
  - id: identificador único (também usado no nome da imagem)
  - preco: preço de venda em meticais
  - precoAntigo: preço riscado (opcional, para promoções)
  - imagem: caminho em assets/images/produtos/ (se não existir, aparece um marcador)
  - tamanhos: lista de tamanhos (vazio = sem tamanho)
  - publico: para quem é — "homem", "mulher" e/ou "crianca"
  - idades: faixas de idade (só produtos de criança) — ver RJS.idades
  - destaque / novo: controlam onde o produto aparece na página inicial
*/
RJS.produtos = [
  {
    id: "camisola-futebol-pro",
    nome: "Camisola de Futebol Pro",
    categoria: "futebol",
    publico: ["homem", "mulher"],
    preco: 1850,
    precoAntigo: 2300,
    imagem: "assets/images/produtos/camisola-futebol-pro.jpg",
    tamanhos: ["S", "M", "L", "XL", "XXL"],
    destaque: true,
    novo: false,
    descricao: "Camisola leve em tecido respirável, ideal para jogos e treinos."
  },
  {
    id: "chuteiras-velocidade",
    nome: "Chuteiras Velocidade FG",
    categoria: "futebol",
    publico: ["homem"],
    preco: 4500,
    imagem: "assets/images/produtos/chuteiras-velocidade.jpg",
    tamanhos: ["39", "40", "41", "42", "43", "44"],
    destaque: true,
    novo: true,
    descricao: "Chuteiras para relva natural, com sola de pitões para máxima tração."
  },
  {
    id: "tenis-corrida-air",
    nome: "Ténis de Corrida Air Run",
    categoria: "corrida",
    publico: ["homem", "mulher"],
    preco: 3900,
    imagem: "assets/images/produtos/tenis-corrida-air.jpg",
    tamanhos: ["38", "39", "40", "41", "42", "43", "44"],
    destaque: true,
    novo: true,
    descricao: "Amortecimento macio e malha respirável para corridas do dia a dia."
  },
  {
    id: "calcoes-treino",
    nome: "Calções de Treino Dry",
    categoria: "ginasio",
    publico: ["homem"],
    preco: 950,
    imagem: "assets/images/produtos/calcoes-treino.jpg",
    tamanhos: ["S", "M", "L", "XL"],
    destaque: true,
    novo: false,
    descricao: "Calções de secagem rápida com bolsos laterais."
  },
  {
    id: "bola-futebol-match",
    nome: "Bola de Futebol Match",
    categoria: "futebol",
    publico: ["homem", "mulher", "crianca"],
    preco: 1200,
    precoAntigo: 1500,
    imagem: "assets/images/produtos/bola-futebol-match.jpg",
    tamanhos: [],
    destaque: false,
    novo: true,
    descricao: "Bola tamanho 5, costurada, para relva e pelado."
  },
  {
    id: "mochila-desporto",
    nome: "Mochila Desportiva 30L",
    categoria: "acessorios",
    publico: ["homem", "mulher", "crianca"],
    preco: 1600,
    imagem: "assets/images/produtos/mochila-desporto.jpg",
    tamanhos: [],
    destaque: false,
    novo: true,
    descricao: "Compartimento para calçado e bolso acolchoado para portátil."
  },
  {
    id: "luvas-ginasio",
    nome: "Luvas de Ginásio Grip",
    categoria: "ginasio",
    publico: ["homem", "mulher"],
    preco: 600,
    imagem: "assets/images/produtos/luvas-ginasio.jpg",
    tamanhos: ["S", "M", "L"],
    destaque: false,
    novo: true,
    descricao: "Proteção das mãos e melhor aderência no levantamento de pesos."
  },
  {
    id: "garrafa-termica",
    nome: "Garrafa Térmica 750ml",
    categoria: "acessorios",
    publico: ["homem", "mulher", "crianca"],
    preco: 450,
    imagem: "assets/images/produtos/garrafa-termica.jpg",
    tamanhos: [],
    destaque: true,
    novo: false,
    descricao: "Mantém a água fria até 24 horas. Sem BPA."
  },
  {
    id: "leggings-treino-mulher",
    nome: "Leggings de Treino Flex",
    categoria: "ginasio",
    publico: ["mulher"],
    preco: 1100,
    imagem: "assets/images/produtos/leggings-treino-mulher.jpg",
    tamanhos: ["XS", "S", "M", "L", "XL"],
    destaque: true,
    novo: true,
    descricao: "Cintura alta e tecido elástico que não fica transparente. Ideal para ginásio e ioga."
  },
  {
    id: "top-desportivo-mulher",
    nome: "Top Desportivo Suporte Médio",
    categoria: "ginasio",
    publico: ["mulher"],
    preco: 850,
    precoAntigo: 1050,
    imagem: "assets/images/produtos/top-desportivo-mulher.jpg",
    tamanhos: ["XS", "S", "M", "L"],
    destaque: false,
    novo: true,
    descricao: "Suporte médio com alças cruzadas e almofadas removíveis."
  },
  {
    id: "kit-futebol-infantil",
    nome: "Kit de Futebol Infantil",
    categoria: "futebol",
    publico: ["crianca"],
    idades: ["3-5", "6-8", "9-12"],
    preco: 1450,
    imagem: "assets/images/produtos/kit-futebol-infantil.jpg",
    tamanhos: ["4A", "6A", "8A", "10A", "12A"],
    destaque: true,
    novo: true,
    descricao: "Camisola e calções para os pequenos craques. Tecido leve e fácil de lavar."
  },
  {
    id: "chuteiras-junior",
    nome: "Chuteiras Júnior Pro",
    categoria: "futebol",
    publico: ["crianca"],
    idades: ["6-8", "9-12", "13-16"],
    preco: 2600,
    imagem: "assets/images/produtos/chuteiras-junior.jpg",
    tamanhos: ["30", "31", "32", "33", "34", "35", "36", "37", "38"],
    destaque: false,
    novo: true,
    descricao: "Chuteiras leves com pitões curtos, para relva natural e sintética."
  },
  {
    id: "tenis-infantil-sprint",
    nome: "Ténis Infantil Sprint",
    categoria: "corrida",
    publico: ["crianca"],
    idades: ["3-5", "6-8", "9-12"],
    preco: 1900,
    imagem: "assets/images/produtos/tenis-infantil-sprint.jpg",
    tamanhos: ["26", "27", "28", "29", "30", "31", "32", "33", "34", "35"],
    destaque: false,
    novo: false,
    descricao: "Fecho de velcro para calçar sozinho e sola flexível para correr e saltar."
  }
];

/* ==========================================================
   FOTOS PROVISÓRIAS DA INTERNET (Unsplash, licença gratuita)
   Servem só para ilustrar o site. Quando tiver as fotos reais,
   ponha USAR_FOTOS_INTERNET = false e coloque os ficheiros nos
   caminhos indicados em "imagem" (assets/images/...).
   ========================================================== */
var USAR_FOTOS_INTERNET = true;

/** Monta o endereço de uma foto do Unsplash já recortada no tamanho certo */
RJS.fotoNet = function (idFoto, largura, altura) {
  return "https://images.unsplash.com/" + idFoto +
    "?auto=format&fit=crop&w=" + largura + "&h=" + altura + "&q=75";
};

/**
 * Atributos src/srcset/sizes de uma imagem, para o navegador descarregar
 * só o tamanho de que precisa (telemóvel: foto pequena; ecrã grande: maior).
 * Funciona com fotos do Unsplash (pede várias larguras com o mesmo recorte).
 * Outras fotos (assets/, /api/fotos/…) ficam só com o src.
 *   tamanhos: o atributo "sizes", ex.: "(max-width: 600px) 50vw, 25vw"
 */
var LARGURAS_FOTO = [160, 320, 480, 640, 800, 1080, 1440, 1920, 2400];
RJS.atributosImagem = function (url, tamanhos) {
  var src = String(url || "");
  var escapar = function (t) {
    return t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  };
  var m = /^https:\/\/images\.unsplash\.com\/[^?]+\?(.*)$/.exec(src);
  var w = m && /(?:^|&)w=(\d+)/.exec(m[1]);
  if (!w) return ' src="' + escapar(src) + '"';
  var largura = Number(w[1]);
  var h = /(?:^|&)h=(\d+)/.exec(m[1]);
  var proporcao = h ? Number(h[1]) / largura : 0;
  var variante = function (l) {
    var v = src.replace(/([?&])w=\d+/, "$1w=" + l).replace(/([?&])q=\d+/, "$1q=70");
    return proporcao ? v.replace(/([?&])h=\d+/, "$1h=" + Math.round(l * proporcao)) : v;
  };
  var lista = LARGURAS_FOTO.filter(function (l) { return l <= largura; });
  if (lista[lista.length - 1] !== largura) lista.push(largura);
  return ' src="' + escapar(variante(Math.min(640, largura))) + '"' +
    ' srcset="' + escapar(lista.map(function (l) { return variante(l) + " " + l + "w"; }).join(", ")) + '"' +
    ' sizes="' + escapar(tamanhos || "100vw") + '"';
};

/** O mesmo, para uma <img> que já existe na página */
RJS.aplicarImagem = function (img, url, tamanhos) {
  if (!img) return;
  var tmp = document.createElement("div");
  tmp.innerHTML = "<img" + RJS.atributosImagem(url, tamanhos) + ">";
  var nova = tmp.firstChild;
  if (nova.getAttribute("srcset")) {
    img.setAttribute("sizes", nova.getAttribute("sizes"));
    img.setAttribute("srcset", nova.getAttribute("srcset"));
  }
  img.src = nova.getAttribute("src");
};

var FOTOS_PRODUTOS = {
  "camisola-futebol-pro": "photo-1552066379-e7bfd22155c5",
  "chuteiras-velocidade": "photo-1511886929837-354d827aae26",
  "tenis-corrida-air": "photo-1571008887538-b36bb32f4571",
  "calcoes-treino": "photo-1640943136566-3edeb13e3d3b",
  "bola-futebol-match": "photo-1579952363873-27f3bade9f55",
  "mochila-desporto": "photo-1553062407-98eeb64c6a62",
  "luvas-ginasio": "photo-1557127972-1c446ea89ea5",
  "garrafa-termica": "photo-1602143407151-7111542de6e8",
  "leggings-treino-mulher": "photo-1599552683573-9dc48255fe85",
  "top-desportivo-mulher": "photo-1606902965551-dce093cda6e7",
  "kit-futebol-infantil": "photo-1622659097972-68f1d8c1829f",
  "chuteiras-junior": "photo-1766247732021-498b394f4e33",
  "tenis-infantil-sprint": "photo-1678192568478-9488ee55def6"
};

var FOTOS_PUBLICOS = {
  homem: "photo-1560073742-bc295f81c3c0",
  mulher: "photo-1480179087180-d9f0ec044897",
  crianca: "photo-1622659097509-4d56de14539e",
  // "Todos": atletas na partida (a mesma foto do slide de corrida)
  todos: "photo-1461896836934-ffe607ba8211"
};

var FOTOS_CATEGORIAS = {
  futebol: "photo-1574629810360-7efbbe195018",
  corrida: "photo-1590333748338-d629e4564ad9",
  ginasio: "photo-1517836357463-d25dfeac3438",
  acessorios: "photo-1509762774605-f07235a08f1f"
};

/* Imagens de banners e categorias usadas nas páginas */
RJS.imagens = {
  hero: "assets/images/banners/hero.jpg",
  /* Slide do topo da página inicial. Cada slide:
     - src: imagem grande (computador); srcMovel: versão mais leve (telemóvel)
     - espelhar: vira a foto na horizontal
     - posicao / posicaoMovel: enquadramento (CSS object-position) */
  heroSlides: [
    { src: "assets/images/banners/hero.jpg" }
  ],
  corrida: "assets/images/banners/corrida.jpg",
  sobre: "assets/images/banners/sobre.jpg",
  categorias: {},
  publicos: {}
};
RJS.categorias.forEach(function (c) {
  RJS.imagens.categorias[c.id] = "assets/images/categorias/" + c.id + ".jpg";
});
RJS.publicos.forEach(function (p) {
  RJS.imagens.publicos[p.id] = "assets/images/categorias/" + p.id + ".jpg";
});

if (USAR_FOTOS_INTERNET) {
  RJS.produtos.forEach(function (p) {
    if (FOTOS_PRODUTOS[p.id]) p.imagem = RJS.fotoNet(FOTOS_PRODUTOS[p.id], 800, 1000);
  });
  // Fotos de alta resolução para o slide do topo (todas com mais de 3400 px de origem)
  var slide = function (id, extra) {
    return Object.assign({
      src: RJS.fotoNet(id, 2400, 1500),
      srcMovel: RJS.fotoNet(id, 900, 1400)
    }, extra || {});
  };
  RJS.imagens.heroSlides = [
    // futebol: remate em grande plano, nítido
    slide("photo-1508087625439-de3978963553", { posicao: "center 60%", posicaoMovel: "70% center" }),
    // ioga (mulher): silhueta ao pôr do sol
    slide("photo-1544367567-0f2fcb009e0b", { posicao: "center 55%", posicaoMovel: "60% center" }),
    // ginásio: atleta com haltere num ginásio escuro (espelhado para ficar à direita)
    slide("photo-1641337221253-fdc7237f6b61", { espelhar: true, posicao: "center 35%", posicaoMovel: "30% center" }),
    // corrida (mulher): ao pôr do sol (espelhada para ficar à direita)
    slide("photo-1603455778956-d71832eafa4e", { espelhar: true, posicao: "center 50%", posicaoMovel: "35% center" }),
    // calistenia: elevações na barra, de costas, ginásio escuro
    slide("photo-1677165733273-dcc3724c00e8", { posicao: "center 25%", posicaoMovel: "55% center" }),
    // ginásio (mulher): agachamento com barra
    slide("photo-1541534741688-6078c6bfb5c5", { posicao: "center 30%", posicaoMovel: "55% center" }),
    // corrida: velocista na partida, pista vermelha
    slide("photo-1461896836934-ffe607ba8211", { posicao: "center 60%", posicaoMovel: "60% center" }),
    // futebol: lance com bola, relva
    slide("photo-1624280157150-4d1ed8632989", { posicao: "center 70%", posicaoMovel: "65% center" })
  ];
  RJS.imagens.hero = RJS.imagens.heroSlides[0].src;
  RJS.imagens.corrida = RJS.fotoNet("photo-1552674605-db6ffd4facb5", 1200, 1000);
  RJS.imagens.sobre = RJS.fotoNet("photo-1574629810360-7efbbe195018", 900, 1100);
  Object.keys(FOTOS_CATEGORIAS).forEach(function (id) {
    RJS.imagens.categorias[id] = RJS.fotoNet(FOTOS_CATEGORIAS[id], 700, 940);
  });
  Object.keys(FOTOS_PUBLICOS).forEach(function (id) {
    RJS.imagens.publicos[id] = RJS.fotoNet(FOTOS_PUBLICOS[id], 900, 1100);
  });
}

/* ==========================================================
   ORIGEM DOS DADOS
   1) Com o servidor (backend) a correr, /api/catalogo.js define
      window.RJS_DADOS com o catálogo da base de dados → é esse
      que vale (RJS.modoApi = true).
   2) Sem servidor, se o painel (admin/) já foi usado neste
      navegador, valem os produtos guardados lá.
   3) Caso contrário, vale o catálogo de origem acima.
   ========================================================== */
RJS.produtosBase = RJS.produtos.slice();
RJS.categoriasBase = RJS.categorias.slice();
RJS.modoApi = !!(window.RJS_DADOS && Array.isArray(window.RJS_DADOS.produtos));

/* Galeria: cada produto tem a lista "imagens" (a primeira é a principal).
   Produtos antigos só tinham "imagem": passam a ter uma lista de uma foto. */
RJS.produtos.forEach(function (p) {
  if (!Array.isArray(p.cores)) p.cores = [];
  if (!Array.isArray(p.imagens) || !p.imagens.length) p.imagens = p.imagem ? [p.imagem] : [];
  if (!p.imagem && p.imagens.length) p.imagem = p.imagens[0];
});

/* O modo sem servidor (dados só no navegador) só existe para ver o
   design neste computador. Num site público, se o servidor falhar,
   a loja avisa em vez de "registar" encomendas só no navegador. */
RJS.local = location.protocol === "file:" ||
  /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ||
  /\.(localhost|test)$/.test(location.hostname);
RJS.modoDemo = !RJS.modoApi && RJS.local;

if (RJS.modoApi) {
  RJS.produtos = window.RJS_DADOS.produtos;
  if (window.RJS_DADOS.categorias && window.RJS_DADOS.categorias.length) RJS.categorias = window.RJS_DADOS.categorias;
  RJS.lojaAdmin = window.RJS_DADOS.loja || {};
} else try {
  var dadosAdmin = JSON.parse(localStorage.getItem("rjs_admin_db") || "null");
  if (dadosAdmin && Array.isArray(dadosAdmin.produtos)) {
    RJS.produtos = dadosAdmin.produtos.filter(function (p) { return p.ativo !== false; });
  }
  if (dadosAdmin && Array.isArray(dadosAdmin.categorias) && dadosAdmin.categorias.length) {
    RJS.categorias = dadosAdmin.categorias;
  }
  RJS.lojaAdmin = (dadosAdmin && dadosAdmin.loja) || {};
} catch (erro) {
  RJS.lojaAdmin = {};
}

/* ---------- Proteção contra robôs ----------
   Os formulários (login, encomenda, códigos de desconto…) pedem ao
   servidor uma "prova" assinada assim que a página abre. Ao enviar,
   a prova segue num cabeçalho; o servidor recusa se faltar, se for
   falsa, se o formulário foi enviado depressa demais (típico de
   robôs) ou se o campo-armadilha escondido vier preenchido. */
var provaPedido = null;
var provaRenovacao = null;
RJS.prepararProtecao = function () {
  if (!RJS.modoApi && !window.RJSA_API) return Promise.resolve("");
  // a prova vale 2 horas: com a página aberta, é trocada a cada hora
  if (!provaRenovacao) {
    provaRenovacao = setInterval(function () { provaPedido = null; RJS.prepararProtecao(); }, 60 * 60 * 1000);
  }
  if (!provaPedido) {
    provaPedido = fetch("/api/protecao", { credentials: "same-origin", cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (d) { return d.prova || ""; })
      .catch(function () { provaPedido = null; return ""; });
  }
  return provaPedido;
};

/* ---------- Pedidos à API (só com o servidor a correr) ----------
   opcoes.protegido: envia a prova anti-robô (e opcoes.armadilha,
   o valor do campo escondido do formulário) */
RJS.api = function (caminho, opcoes) {
  opcoes = opcoes || {};
  var prova = opcoes.protegido ? RJS.prepararProtecao() : Promise.resolve("");
  return prova.then(function (valorProva) {
    var cabecalhos = {};
    if (opcoes.corpo) cabecalhos["Content-Type"] = "application/json";
    if (opcoes.protegido) {
      cabecalhos["X-RJS-Prova"] = valorProva;
      cabecalhos["X-RJS-Armadilha"] = opcoes.armadilha || "";
    }
    return fetch("/api" + caminho, {
      method: opcoes.metodo || "GET",
      headers: cabecalhos,
      body: opcoes.corpo ? JSON.stringify(opcoes.corpo) : undefined,
      credentials: "same-origin"
    });
  }).then(function (resposta) {
    if (resposta.status === 204) return null;
    return resposta.json().catch(function () { return {}; }).then(function (dados) {
      if (!resposta.ok) {
        var erro = new Error((dados && dados.erro) || "Não foi possível contactar o servidor.");
        erro.estado = resposta.status;
        erro.detalhes = dados && dados.detalhes;
        throw erro;
      }
      return dados;
    });
  }, function () {
    throw new Error("Sem ligação ao servidor. Verifique a internet e tente novamente.");
  });
};

/* ---------- Imagens que não carregam e botões de imprimir ----------
   Em vez de atributos onerror="…"/onclick="…" (que obrigariam a CSP a
   permitir código embutido), as imagens levam data-falha:
     remover → tira a imagem; remover-pai → tira o elemento à volta;
     esconder → deixa o espaço vazio.
   E os botões data-acao="imprimir" abrem a impressão. */
(function () {
  function tratar(img) {
    var acao = img.getAttribute("data-falha");
    if (acao === "remover") img.remove();
    else if (acao === "remover-pai" && img.parentNode) img.parentNode.remove();
    else if (acao === "esconder") img.style.visibility = "hidden";
  }
  document.addEventListener("error", function (ev) {
    var alvo = ev.target;
    if (alvo && alvo.tagName === "IMG" && alvo.hasAttribute("data-falha")) tratar(alvo);
  }, true);
  // imagens do HTML que já falharam antes de este ficheiro carregar
  document.querySelectorAll("img[data-falha]").forEach(function (img) {
    if (img.complete && img.getAttribute("src") && img.naturalWidth === 0) tratar(img);
  });
  document.addEventListener("click", function (ev) {
    if (ev.target.closest && ev.target.closest('[data-acao="imprimir"]')) window.print();
  });
})();

/* ---------- Variantes (tamanho e cor) ----------
   curto: "Tam. M · Preto" (mensagens) · longo: "Tamanho: M · Cor: Preto" (carrinho) */
RJS.textoVariante = function (tamanho, cor, longo) {
  var partes = [];
  if (tamanho) partes.push((longo ? "Tamanho: " : "Tam. ") + tamanho);
  if (cor) partes.push((longo ? "Cor: " : "") + cor);
  return partes.join(" · ");
};

/** Precisa de escolher alguma opção antes de ir para o carrinho? */
RJS.temVariantes = function (p) {
  return !!((p.tamanhos && p.tamanhos.length) || (p.cores && p.cores.length));
};

/* ---------- Utilitários do catálogo ---------- */

/** Formata um valor em meticais: 1850 -> "1.850,00 MT" */
RJS.formatarPreco = function (valor) {
  var numero = Number(valor || 0).toFixed(2).split(".");
  var inteiro = numero[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return inteiro + "," + numero[1] + " MT";
};

RJS.obterProduto = function (id) {
  return RJS.produtos.find(function (p) { return p.id === id; }) || null;
};

RJS.obterPublico = function (id) {
  return RJS.publicos.find(function (p) { return p.id === id; }) || null;
};

RJS.obterIdade = function (id) {
  return RJS.idades.find(function (i) { return i.id === id; }) || null;
};

RJS.obterCategoria = function (id) {
  return RJS.categorias.find(function (c) { return c.id === id; }) || null;
};

RJS.escapar = function (texto) {
  return String(texto == null ? "" : texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
};

/** Iniciais usadas no marcador quando a imagem ainda não existe */
RJS.iniciais = function (nome) {
  return String(nome).split(/\s+/).slice(0, 2).map(function (p) { return p[0]; }).join("");
};

/* ==========================================================
   PESQUISA
   - sem acentos nem maiúsculas ("ténis" = "tenis");
   - singular e plural ("chuteira" = "chuteiras", "calção" = "calções");
   - sinónimos: "camisa" encontra camisola, camiseta, t-shirt, jersey…
   - pequenos erros de escrita em palavras compridas ("chuteria");
   - os resultados vêm ordenados por relevância (nome > categoria > descrição).
   Para acrescentar sinónimos, junte palavras a um dos grupos abaixo
   (ou crie um grupo novo) — uma palavra só, sem acentos e no singular.
   ========================================================== */
RJS.SINONIMOS = [
  ["camisa", "camisola", "camiseta", "t-shirt", "tshirt", "jersey", "blusa", "equipamento", "polo"],
  ["equipa", "team", "clube", "selecao", "equipamento", "kit"],
  ["chuteira", "bota", "chuteirinha", "pitons"],
  ["tenis", "sapatilha", "sapato", "calcado", "sneaker"],
  ["calcao", "calcoes", "short", "bermuda"],
  ["legging", "calca", "licra", "collant"],
  ["top", "soutien", "sutia", "bra"],
  ["casaco", "agasalho", "fato", "jaqueta", "hoodie", "sweat"],
  ["bola", "ball"],
  ["mochila", "saco", "bolsa", "mala"],
  ["garrafa", "cantil", "squeeze", "termica", "agua"],
  ["luva", "luvas"],
  ["meia", "peuga", "meias"],
  ["ginasio", "gym", "academia", "musculacao", "fitness", "treino"],
  ["futebol", "soccer", "futsal"],
  ["crianca", "infantil", "kids", "miudo", "junior", "menino", "menina"],
  ["mulher", "feminino", "senhora", "women"],
  ["homem", "masculino", "senhor", "men"]
];

var PALAVRAS_VAZIAS = ["de", "da", "do", "das", "dos", "para", "com", "e", "o", "a", "os", "as", "em", "um", "uma"];

RJS.normalizarTexto = function (texto) {
  return String(texto || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/\bt[\s-]+shirt/g, "tshirt")
    .replace(/[^a-z0-9]+/g, " ").trim();
};

/** "chuteiras" → "chuteira", "calcoes" → "calcao", "tenis" fica "tenis" */
function singular(palavra) {
  if (palavra.length <= 3) return palavra;
  if (/oes$/.test(palavra) || /aes$/.test(palavra)) return palavra.slice(0, -3) + "ao";
  if (/is$/.test(palavra)) return palavra; // ténis, lápis
  if (/[^s]s$/.test(palavra)) return palavra.slice(0, -1);
  return palavra;
}

/** Diferença entre duas palavras: 1 letra trocada, a mais, a menos, ou duas vizinhas trocadas */
function quaseIgual(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length === b.length) {
    var d = [];
    for (var k = 0; k < a.length; k++) if (a[k] !== b[k]) d.push(k);
    if (d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]]) return true;
  }
  var i = 0, j = 0, dif = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++dif > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return dif + (a.length - i) + (b.length - j) <= 1;
}

/** Todas as formas de uma palavra da pesquisa (ela + sinónimos) */
function formas(palavra) {
  var base = singular(palavra);
  var lista = [base];
  RJS.SINONIMOS.forEach(function (grupo) {
    var normal = grupo.map(function (g) { return singular(RJS.normalizarTexto(g)); });
    if (normal.indexOf(base) > -1) {
      normal.forEach(function (s) { if (lista.indexOf(s) === -1) lista.push(s); });
    }
  });
  return lista;
}

/** Quão bem uma palavra (e os sinónimos) aparece num texto: 0 = não aparece */
function encontrar(palavra, palavrasTexto) {
  var lista = formas(palavra);
  var melhor = 0;
  palavrasTexto.forEach(function (pt) {
    var p = singular(pt);
    lista.forEach(function (f, k) {
      var pontos = 0;
      if (p === f) pontos = 3;                                    // palavra igual
      else if (f.length >= 3 && p.indexOf(f) === 0) pontos = 2;       // começo de palavra
      else if (f.length >= 5 && quaseIgual(p, f)) pontos = 1.5;    // pequeno erro de escrita
      if (pontos && k > 0) pontos *= 0.8;                         // sinónimo vale um pouco menos
      if (pontos > melhor) melhor = pontos;
    });
  });
  return melhor;
}

/** Pontuação de um produto para a pesquisa (0 = não corresponde) */
RJS.pontuarPesquisa = function (p, termo) {
  var palavras = RJS.normalizarTexto(termo).split(" ").filter(function (x) {
    return x && PALAVRAS_VAZIAS.indexOf(x) === -1;
  });
  if (!palavras.length) return 1;
  var categoria = RJS.obterCategoria(p.categoria);
  var publicos = (p.publico || []).map(function (id) { var x = RJS.obterPublico(id); return x ? x.nome : ""; }).join(" ");
  var zonas = [
    { peso: 3, palavras: RJS.normalizarTexto(p.nome).split(" ") },
    { peso: 2, palavras: RJS.normalizarTexto((categoria ? categoria.nome : "") + " " + publicos).split(" ") },
    { peso: 1, palavras: RJS.normalizarTexto((p.descricao || "") + " " + (p.sku || "")).split(" ") }
  ];
  var total = 0;
  for (var i = 0; i < palavras.length; i++) {
    var melhor = 0;
    zonas.forEach(function (z) {
      var v = encontrar(palavras[i], z.palavras) * z.peso;
      if (v > melhor) melhor = v;
    });
    if (!melhor) return 0; // todas as palavras têm de aparecer (ou um sinónimo)
    total += melhor;
  }
  return total;
};

/** Produtos que correspondem à pesquisa, do mais relevante para o menos */
RJS.pesquisar = function (termo, lista) {
  return (lista || RJS.produtos)
    .map(function (p) { return { p: p, pontos: RJS.pontuarPesquisa(p, termo) }; })
    .filter(function (x) { return x.pontos > 0; })
    .sort(function (a, b) { return b.pontos - a.pontos || (b.p.destaque ? 1 : 0) - (a.p.destaque ? 1 : 0); })
    .map(function (x) { return x.p; });
};

/** Outras pesquisas parecidas, para sugerir (ex.: camisa → camisola, camiseta) */
RJS.pesquisasRelacionadas = function (termo) {
  var palavras = RJS.normalizarTexto(termo).split(" ").filter(function (x) { return x && PALAVRAS_VAZIAS.indexOf(x) === -1; });
  var sugestoes = [];
  palavras.forEach(function (palavra) {
    formas(palavra).slice(1).forEach(function (s) {
      if (sugestoes.length < 6 && sugestoes.indexOf(s) === -1 && s !== singular(palavra)) sugestoes.push(s);
    });
  });
  // e as categorias relacionadas com o que foi encontrado
  RJS.pesquisar(termo).slice(0, 6).forEach(function (p) {
    var c = RJS.obterCategoria(p.categoria);
    var nome = c ? RJS.normalizarTexto(c.nome) : "";
    if (nome && sugestoes.length < 8 && sugestoes.indexOf(nome) === -1 && palavras.indexOf(nome) === -1) sugestoes.push(nome);
  });
  return sugestoes;
};

/* ==========================================================
   DESCRIÇÃO DOS PRODUTOS COM FORMATAÇÃO SIMPLES
   Escreve-se no painel como texto normal:
     - linha em branco      → novo parágrafo
     - "- " no início       → item de lista (também "• " ou "* ")
     - linha só **assim**   → título de secção
     - **assim** no meio    → negrito
   Todo o HTML é escapado ANTES de formatar: não há forma de
   meter código na página através da descrição.
   ========================================================== */
var ITEM_LISTA = /^\s*[-•*]\s+/;
var LINHA_TITULO = /^\s*\*\*([^*]+)\*\*\s*:?\s*$/;

function negrito(textoEscapado) {
  return textoEscapado.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

/** HTML formatado da descrição completa */
RJS.formatarDescricao = function (texto) {
  var linhas = String(texto || "").replace(/\r\n?/g, "\n").split("\n");
  var html = [];
  var paragrafo = [];
  var lista = [];
  function fecharParagrafo() {
    if (paragrafo.length) html.push("<p>" + paragrafo.join("<br>") + "</p>");
    paragrafo = [];
  }
  function fecharLista() {
    if (lista.length) html.push("<ul>" + lista.map(function (i) { return "<li>" + i + "</li>"; }).join("") + "</ul>");
    lista = [];
  }
  linhas.forEach(function (linha) {
    var limpa = linha.trim();
    if (!limpa) {
      fecharParagrafo();
      fecharLista();
      return;
    }
    var titulo = LINHA_TITULO.exec(limpa);
    if (titulo) {
      fecharParagrafo();
      fecharLista();
      html.push("<h3 class=\"descricao__titulo\">" + RJS.escapar(titulo[1].trim()) + "</h3>");
      return;
    }
    if (ITEM_LISTA.test(limpa)) {
      fecharParagrafo();
      lista.push(negrito(RJS.escapar(limpa.replace(ITEM_LISTA, ""))));
      return;
    }
    fecharLista();
    paragrafo.push(negrito(RJS.escapar(limpa)));
  });
  fecharParagrafo();
  fecharLista();
  return html.join("");
};

/** Resumo para mostrar ao lado do preço: o 1.º parágrafo, sem formatação */
RJS.resumoDescricao = function (texto, maximo) {
  maximo = maximo || 240;
  var blocos = String(texto || "").replace(/\r\n?/g, "\n").split(/\n\s*\n/);
  var primeiro = "";
  for (var i = 0; i < blocos.length; i++) {
    var linhas = blocos[i].split("\n").filter(function (l) {
      return l.trim() && !LINHA_TITULO.test(l.trim()) && !ITEM_LISTA.test(l);
    });
    if (linhas.length) { primeiro = linhas.join(" "); break; }
  }
  primeiro = primeiro.replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
  if (primeiro.length > maximo) primeiro = primeiro.slice(0, maximo).replace(/\s+\S*$/, "") + "…";
  return primeiro;
};

/* ==========================================================
   FAVORITOS (♡) — guardados só neste telemóvel/computador,
   sem conta. Lista de ids em localStorage "rjs_favoritos".
   ========================================================== */
RJS.favoritos = (function () {
  var CHAVE = "rjs_favoritos";
  function ler() {
    try {
      var v = JSON.parse(localStorage.getItem(CHAVE) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) {
      return [];
    }
  }
  function gravar(lista) {
    try { localStorage.setItem(CHAVE, JSON.stringify(lista)); } catch (e) { /* sem armazenamento */ }
    document.dispatchEvent(new CustomEvent("favoritos:atualizado"));
  }
  return {
    /** ids dos favoritos que ainda existem na loja */
    lista: function () {
      return ler().filter(function (id) { return RJS.obterProduto(id); });
    },
    tem: function (id) { return ler().indexOf(id) > -1; },
    alternar: function (id) {
      var lista = ler();
      var i = lista.indexOf(id);
      if (i > -1) lista.splice(i, 1); else lista.unshift(id);
      gravar(lista.slice(0, 100));
      return i === -1;
    }
  };
})();

var CORACAO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"/></svg>';
RJS.iconeCoracao = CORACAO;

/** Botão ♡ de um produto (no cartão ou na página do produto) */
RJS.botaoFavorito = function (p, classe) {
  var ativo = RJS.favoritos.tem(p.id);
  return '<button type="button" class="favorito ' + (classe || "") + (ativo ? " ativo" : "") + '" data-favorito="' + RJS.escapar(p.id) + '"' +
    ' aria-pressed="' + ativo + '" aria-label="' + (ativo ? "Tirar dos favoritos" : "Guardar nos favoritos") + ": " + RJS.escapar(p.nome) + '">' +
    CORACAO + "</button>";
};

/* Clique em qualquer ♡ da página: guarda/tira e atualiza todos os botões do produto */
document.addEventListener("click", function (ev) {
  var b = ev.target.closest && ev.target.closest("[data-favorito]");
  if (!b) return;
  ev.preventDefault();
  var id = b.getAttribute("data-favorito");
  var agora = RJS.favoritos.alternar(id);
  var p = RJS.obterProduto(id);
  document.querySelectorAll('[data-favorito="' + id.replace(/"/g, "") + '"]').forEach(function (x) {
    x.classList.toggle("ativo", agora);
    x.setAttribute("aria-pressed", String(agora));
    x.setAttribute("aria-label", (agora ? "Tirar dos favoritos" : "Guardar nos favoritos") + ": " + (p ? p.nome : ""));
  });
  if (RJS.aviso) RJS.aviso(agora ? "Guardado nos favoritos ♡" : "Retirado dos favoritos");
});

/* ==========================================================
   ESTRELAS DAS AVALIAÇÕES
   ========================================================== */
/** ★★★★☆ com meias estrelas (só desenho; o texto acessível vai à parte) */
RJS.htmlEstrelas = function (media) {
  var html = '<span class="estrelas" aria-hidden="true">';
  for (var i = 1; i <= 5; i++) {
    var cheio = media >= i ? 100 : media > i - 1 ? Math.round((media - (i - 1)) * 100) : 0;
    html += '<span class="estrela"><span class="estrela__cheia" data-largura="' + cheio + '"></span></span>';
  }
  return html + "</span>";
};

/** Pinta as meias estrelas (larguras definidas por JS, sem estilos no HTML) */
RJS.pintarEstrelas = function (raiz) {
  (raiz || document).querySelectorAll(".estrela__cheia[data-largura]").forEach(function (s) {
    s.style.width = s.getAttribute("data-largura") + "%";
    s.removeAttribute("data-largura");
  });
};

/** "4,7" */
RJS.formatarMedia = function (media) {
  return (Math.round(media * 10) / 10).toFixed(1).replace(".", ",");
};

/* ==========================================================
   PROMOÇÕES COM PRAZO
   O servidor já envia o preço com desconto; aqui só se mostra
   quanto tempo falta (p.promocao.fim).
   ========================================================== */
RJS.textoPrazoPromo = function (fimIso) {
  var fim = new Date(fimIso);
  var falta = fim.getTime() - Date.now();
  if (!(falta > 0)) return "";
  var horas = falta / 3600000;
  if (horas < 1) return "Termina em " + Math.max(1, Math.ceil(falta / 60000)) + " min";
  if (horas < 24) return "Termina em " + Math.ceil(horas) + " h";
  var dia = fim.toLocaleDateString("pt-PT", { weekday: "long" });
  var hora = fim.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });
  if (horas < 7 * 24) return "Até " + dia + ", " + hora;
  return "Até " + fim.toLocaleDateString("pt-PT", { day: "numeric", month: "long" });
};

/** Contagem decrescente: "2 d 04 h 12 min 33 s" */
RJS.contagemPromo = function (fimIso) {
  var s = Math.max(0, Math.floor((new Date(fimIso).getTime() - Date.now()) / 1000));
  var d = Math.floor(s / 86400);
  var h = Math.floor((s % 86400) / 3600);
  var m = Math.floor((s % 3600) / 60);
  var p = function (n) { return String(n).padStart(2, "0"); };
  return (d ? d + " d " : "") + p(h) + " h " + p(m) + " min " + p(s % 60) + " s";
};

RJS.iconeRelogio = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>';

// atualiza as contagens decrescentes visíveis (página do produto)
setInterval(function () {
  var els = document.querySelectorAll("[data-fim-promo]");
  for (var i = 0; i < els.length; i++) els[i].textContent = RJS.contagemPromo(els[i].getAttribute("data-fim-promo"));
}, 1000);
