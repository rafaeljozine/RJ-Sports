/* ==========================================================
   RJ SPORTS — Admin: produtos
   - produtos.html            → lista com pesquisa e filtros
   - adicionar-produto.html   → formulário novo
   - editar-produto.html?id=  → formulário de edição
   ========================================================== */

(function () {
  var pagina = document.body.getAttribute("data-pagina");
  var e = RJSA.e;
  var ic = RJSA.icones;

  if (pagina === "produtos") lista();
  else formulario(pagina === "editar-produto");

  function nomeCategoria(db, id) {
    var c = db.categorias.filter(function (x) { return x.id === id; })[0];
    return c ? c.nome : "—";
  }

  function margem(p) {
    if (!p.custo || !p.preco) return null;
    return Math.round(((p.preco - p.custo) / p.preco) * 100);
  }

  /* ==========================================================
     LISTA
     ========================================================== */
  function lista() {
    var conteudo = RJSA.montar({
      pagina: "produtos",
      titulo: "Produtos",
      acoes: '<a class="btn-adm btn-adm--primario" href="adicionar-produto.html">' + ic.mais + " Adicionar produto</a>"
    });
    if (!conteudo) return;
    var db = RJSA.db.obter();
    var filtro = { q: "", categoria: "", estado: RJSA.parametro("estado") || "" };

    function filtrados() {
      var t = RJSA.slug(filtro.q);
      return db.produtos.filter(function (p) {
        if (t && RJSA.slug(p.nome + " " + (p.sku || "")).indexOf(t) === -1) return false;
        if (filtro.categoria && p.categoria !== filtro.categoria) return false;
        if (filtro.estado === "ativos" && p.ativo === false) return false;
        if (filtro.estado === "inativos" && p.ativo !== false) return false;
        if (filtro.estado === "stock" && Number(p.stock) > 3) return false;
        return true;
      });
    }

    function linha(p) {
      var m = margem(p);
      var stock = Number(p.stock);
      return "<tr>" +
        '<td><div class="produto-celula">' + RJSA.miniatura(p) +
        '<div><strong><a href="editar-produto.html?id=' + encodeURIComponent(p.id) + '">' + e(p.nome) + "</a></strong><small>" + e(p.sku || "") + "</small></div></div></td>" +
        "<td>" + e(nomeCategoria(db, p.categoria)) + "</td>" +
        '<td class="num">' + RJSA.preco(p.preco) +
        (p.precoAntigo ? '<br><small style="text-decoration:line-through;color:var(--admin-texto-suave)">' + RJSA.preco(p.precoAntigo) + "</small>" : "") + "</td>" +
        '<td class="num">' + (p.custo ? RJSA.preco(p.custo) + "<br><small>" + m + "% margem</small>" : "—") + "</td>" +
        '<td class="num"><span class="' + (stock === 0 ? "stock-zero" : stock <= 3 ? "stock-baixo" : "") + '">' + (isNaN(stock) ? "—" : stock) + "</span></td>" +
        "<td>" + (p.ativo === false ? '<span class="estado estado--inativo">Oculto</span>' : '<span class="estado estado--ativo">Visível</span>') + "</td>" +
        '<td class="acoes">' +
        '<a class="btn-icone" href="../produto.html?id=' + encodeURIComponent(p.id) + '" target="_blank" rel="noopener" aria-label="Ver na loja" title="Ver na loja">' + ic.ver + "</a>" +
        '<a class="btn-icone" href="editar-produto.html?id=' + encodeURIComponent(p.id) + '" aria-label="Editar" title="Editar">' + ic.editar + "</a>" +
        '<button class="btn-icone" data-duplicar="' + e(p.id) + '" aria-label="Duplicar" title="Duplicar">' + ic.duplicar + "</button>" +
        '<button class="btn-icone btn-icone--perigo" data-apagar="' + e(p.id) + '" aria-label="Apagar" title="Apagar">' + ic.apagar + "</button>" +
        "</td></tr>";
    }

    function desenhar() {
      var itens = filtrados();
      conteudo.querySelector("tbody").innerHTML = itens.length
        ? itens.map(linha).join("")
        : '<tr><td colspan="7" class="vazio-tabela">Nenhum produto encontrado.</td></tr>';
      conteudo.querySelector("[data-contagem]").textContent =
        itens.length + " de " + db.produtos.length + " produtos";
    }

    conteudo.innerHTML =
      '<div class="ferramentas">' +
      '<label class="ferramentas__pesquisa">' + ic.pesquisa + '<input type="search" placeholder="Pesquisar por nome ou SKU" data-filtro="q"></label>' +
      '<select data-filtro="categoria" aria-label="Categoria"><option value="">Todas as categorias</option>' +
      db.categorias.map(function (c) { return '<option value="' + e(c.id) + '">' + e(c.nome) + "</option>"; }).join("") + "</select>" +
      '<select data-filtro="estado" aria-label="Estado"><option value="">Todos</option><option value="ativos">Visíveis na loja</option><option value="inativos">Ocultos</option><option value="stock">Stock baixo (≤ 3)</option></select>' +
      '<div class="ferramentas__direita"><button class="btn-adm" data-exportar>' + ic.descarregar + " Exportar CSV</button></div>" +
      "</div>" +
      '<div class="cartao"><div class="tabela-caixa"><table class="tabela"><thead><tr>' +
      '<th>Produto</th><th>Categoria</th><th class="num">Preço</th><th class="num">Custo</th><th class="num">Stock</th><th>Loja</th><th class="acoes"></th>' +
      "</tr></thead><tbody></tbody></table></div>" +
      '<div class="paginacao"><span data-contagem></span><span>Produtos ocultos não aparecem na loja.</span></div></div>';

    conteudo.querySelector('[data-filtro="estado"]').value = filtro.estado;

    conteudo.addEventListener("input", function (ev) {
      var f = ev.target.getAttribute("data-filtro");
      if (f) {
        filtro[f] = ev.target.value;
        desenhar();
      }
    });

    conteudo.addEventListener("click", function (ev) {
      var dup = ev.target.closest("[data-duplicar]");
      if (dup) {
        var original = db.produtos.filter(function (x) { return x.id === dup.getAttribute("data-duplicar"); })[0];
        var copia = JSON.parse(JSON.stringify(original));
        copia.nome = original.nome + " (cópia)";
        copia.id = idUnico(db, RJSA.slug(copia.nome));
        copia.sku = (original.sku || "") + "-C";
        copia.ativo = false;
        db.produtos.push(copia);
        RJSA.db.guardar();
        RJSA.aviso("Produto duplicado (fica oculto até o rever).");
        desenhar();
        return;
      }
      var ap = ev.target.closest("[data-apagar]");
      if (ap) {
        var p = db.produtos.filter(function (x) { return x.id === ap.getAttribute("data-apagar"); })[0];
        RJSA.confirmar({
          titulo: "Apagar produto",
          texto: "Apagar \"" + p.nome + "\"? As encomendas antigas continuam a mostrar este produto. Se só quer escondê-lo da loja, edite-o e desligue \"Visível na loja\".",
          botao: "Apagar",
          perigo: true
        }).then(function (sim) {
          if (!sim) return;
          db.produtos = db.produtos.filter(function (x) { return x !== p; });
          RJSA.db.guardar();
          RJSA.aviso("Produto apagado.");
          desenhar();
        });
        return;
      }
      if (ev.target.closest("[data-exportar]")) {
        RJSA.csv(
          ["SKU", "Nome", "Categoria", "Preço (MT)", "Preço antigo (MT)", "Custo (MT)", "Margem %", "Stock", "Visível"],
          filtrados().map(function (p) {
            return [p.sku, p.nome, nomeCategoria(db, p.categoria), p.preco, p.precoAntigo || "", p.custo || "", margem(p) == null ? "" : margem(p), p.stock, p.ativo === false ? "Não" : "Sim"];
          }),
          "produtos-rj-sports.csv"
        );
      }
    });

    desenhar();
  }

  function idUnico(db, base) {
    var id = base || "produto";
    var n = 2;
    while (db.produtos.some(function (x) { return x.id === id; })) id = base + "-" + n++;
    return id;
  }

  /* ==========================================================
     FORMULÁRIO (adicionar / editar)
     ========================================================== */
  function formulario(editar) {
    var conteudo = RJSA.montar({
      pagina: "produtos",
      titulo: editar ? "Editar produto" : "Adicionar produto",
      acoes: '<a class="btn-adm" href="produtos.html">' + ic.voltar + " Produtos</a>"
    });
    if (!conteudo) return;
    var db = RJSA.db.obter();

    var produto = null;
    if (editar) {
      var id = RJSA.parametro("id");
      produto = db.produtos.filter(function (x) { return x.id === id; })[0];
      if (!produto) {
        conteudo.innerHTML = '<div class="cartao"><div class="vazio-tabela">Produto não encontrado. <a class="ligacao" href="produtos.html">Voltar à lista</a></div></div>';
        return;
      }
    }
    var p = produto || { ativo: true, publico: [], idades: [], tamanhos: [], stock: 0 };
    var tamanhos = (p.tamanhos || []).slice();
    var cores = (p.cores || []).map(function (c) { return { nome: c.nome, hex: c.hex || "" }; });
    var CORES_RAPIDAS = [
      ["Preto", "#111111"], ["Branco", "#ffffff"], ["Cinzento", "#9ca3af"], ["Azul", "#1d4ed8"],
      ["Azul-marinho", "#1e2a4a"], ["Vermelho", "#dc2626"], ["Verde", "#16a34a"], ["Amarelo", "#facc15"],
      ["Laranja", "#f97316"], ["Rosa", "#ec4899"], ["Roxo", "#7c3aed"], ["Castanho", "#7c4a1e"]
    ];
    var MAX_FOTOS = 8;
    var fotos = (p.imagens && p.imagens.length ? p.imagens : (p.imagem ? [p.imagem] : [])).slice();
    var aEnviar = 0;

    var PRESETS = {
      "Roupa (XS–XXL)": ["XS", "S", "M", "L", "XL", "XXL"],
      "Calçado adulto (38–44)": ["38", "39", "40", "41", "42", "43", "44"],
      "Criança por idade (4A–12A)": ["4A", "6A", "8A", "10A", "12A"],
      "Calçado criança (28–35)": ["28", "29", "30", "31", "32", "33", "34", "35"]
    };

    function chips(nome, lista, marcados) {
      return '<div class="opcoes-chips">' + lista.map(function (o) {
        return '<label><input type="checkbox" name="' + nome + '" value="' + e(o.id) + '"' + (marcados.indexOf(o.id) > -1 ? " checked" : "") +
          "><span>" + e(o.nome) + "</span></label>";
      }).join("") + "</div>";
    }

    function interruptor(nome, texto, ligado, ajuda) {
      return '<label class="interruptor"><input type="checkbox" name="' + nome + '"' + (ligado ? " checked" : "") +
        '><span class="interruptor__trilho"></span><span>' + texto + (ajuda ? '<br><small style="color:var(--admin-texto-suave);font-weight:400">' + ajuda + "</small>" : "") + "</span></label>";
    }

    conteudo.innerHTML =
      '<form class="form-admin" id="form-produto" novalidate>' +
      '<div class="grelha-admin grelha-admin--2" style="align-items:start">' +

      // coluna principal
      '<div class="grelha-admin">' +
      '<section class="cartao"><div class="cartao__topo"><h2>Informação</h2></div><div class="cartao__corpo"><div class="grelha-campos">' +
      '<div class="campo campo--inteiro" data-campo="nome"><label for="f-nome">Nome do produto</label><input id="f-nome" name="nome" value="' + e(p.nome || "") + '"><span class="campo__erro">Escreva o nome do produto.</span></div>' +
      '<div class="campo" data-campo="categoria"><label for="f-categoria">Categoria</label><select id="f-categoria" name="categoria"><option value="">Escolha…</option>' +
      db.categorias.map(function (c) { return '<option value="' + e(c.id) + '"' + (c.id === p.categoria ? " selected" : "") + ">" + e(c.nome) + "</option>"; }).join("") +
      '</select><span class="campo__erro">Escolha a categoria.</span></div>' +
      '<div class="campo"><label for="f-sku">SKU / referência</label><input id="f-sku" name="sku" value="' + e(p.sku || "") + '" placeholder="Ex.: RJS-014"></div>' +
      '<div class="campo campo--inteiro"><label for="f-descricao">Descrição</label><textarea id="f-descricao" name="descricao" rows="10" placeholder="Materiais, utilização, detalhes que ajudam o cliente a decidir…">' + e(p.descricao || "") + "</textarea>" +
      '<div class="descricao-ajuda"><strong>Formatação:</strong> linha em branco = novo parágrafo · <code>- texto</code> = lista · ' +
      '<code>**Título**</code> sozinho numa linha = título · <code>**palavra**</code> = negrito. O 1.º parágrafo aparece ao lado do preço.</div>' +
      '<details class="descricao-previa"><summary>Ver como fica na loja</summary><div class="descricao-previa__resumo" id="previa-resumo"></div><div class="descricao" id="previa-descricao"></div></details>' +
      "</div>" +
      "</div></div></section>" +

      '<section class="cartao"><div class="cartao__topo"><h2>Preço e margem</h2></div><div class="cartao__corpo"><div class="grelha-campos grelha-campos--3">' +
      '<div class="campo" data-campo="preco"><label for="f-preco">Preço de venda</label><div class="campo-prefixo"><input id="f-preco" name="preco" type="number" min="0" step="10" value="' + (p.preco || "") + '"><span>MT</span></div><span class="campo__erro">Indique o preço.</span></div>' +
      '<div class="campo" data-campo="precoAntigo"><label for="f-antigo">Preço antigo</label><div class="campo-prefixo"><input id="f-antigo" name="precoAntigo" type="number" min="0" step="10" value="' + (p.precoAntigo || "") + '"><span>MT</span></div><span class="campo__ajuda">Aparece riscado (promoção).</span><span class="campo__erro">Tem de ser maior que o preço de venda.</span></div>' +
      '<div class="campo"><label for="f-custo">Custo (fornecedor)</label><div class="campo-prefixo"><input id="f-custo" name="custo" type="number" min="0" step="10" value="' + (p.custo || "") + '"><span>MT</span></div><span class="campo__ajuda">Não aparece na loja.</span></div>' +
      '</div><div class="margem" style="margin-top:16px" id="margem"></div></div></section>' +

      '<section class="cartao"><div class="cartao__topo"><h2>Tamanhos e stock</h2></div><div class="cartao__corpo"><div class="grelha-campos">' +
      '<div class="campo campo--inteiro"><label for="f-tamanho">Tamanhos</label>' +
      '<div class="etiquetas-input" id="etiquetas"><input id="f-tamanho" placeholder="Escreva e carregue Enter (vazio = sem tamanho)"></div>' +
      '<div class="opcoes-chips" style="margin-top:8px">' + Object.keys(PRESETS).map(function (k) {
        return '<button type="button" class="btn-adm" data-preset="' + e(k) + '" style="min-height:30px;font-size:.75rem">' + e(k) + "</button>";
      }).join("") + "</div>" +
      // números de calçado: qualquer intervalo entre 5 e 50
      '<div class="intervalo-calcado">' +
      '<span>Números de calçado: de</span>' +
      '<input type="number" id="calcado-de" min="5" max="50" step="1" value="38" aria-label="Primeiro número">' +
      "<span>a</span>" +
      '<input type="number" id="calcado-ate" min="5" max="50" step="1" value="44" aria-label="Último número">' +
      '<button type="button" class="btn-adm" data-intervalo-calcado style="min-height:30px;font-size:.75rem">Pôr estes números</button>' +
      "</div>" +
      '<span class="campo__ajuda">Pode também escrever cada número à mão (ex.: 38, 38.5, 39). Números de calçado entre 5 e 50.</span>' +
      "</div>" +
      '<div class="campo campo--inteiro"><label for="f-cor-nome">Cores</label>' +
      '<div class="cores-admin" id="cores-escolhidas"></div>' +
      '<div class="opcoes-chips" style="margin-top:8px">' + CORES_RAPIDAS.map(function (c) {
        return '<button type="button" class="btn-adm botao-cor" data-cor-rapida="' + e(c[0]) + '" data-hex="' + c[1] + '"><span class="botao-cor__amostra" data-hex="' + c[1] + '"></span>' + e(c[0]) + "</button>";
      }).join("") + "</div>" +
      '<div class="cor-nova"><input id="f-cor-nome" maxlength="30" placeholder="Outra cor (ex.: Verde-água)">' +
      '<input type="color" id="f-cor-hex" value="#0057ff" aria-label="Amostra da cor">' +
      '<button type="button" class="btn-adm" data-juntar-cor>Adicionar</button></div>' +
      '<span class="campo__ajuda">Se o produto tiver cores, o cliente tem de escolher uma. Sem cores, não aparece nada na loja.</span>' +
      "</div>" +
      '<div class="campo"><label for="f-stock">Stock disponível</label><input id="f-stock" name="stock" type="number" min="0" step="1" value="' + (p.stock == null ? "" : p.stock) + '"><span class="campo__ajuda">Em dropshipping, a quantidade que o fornecedor tem.</span></div>' +
      '<div class="campo"><label for="f-fornecedor">Fornecedor</label><select id="f-fornecedor" name="fornecedorId"><option value="">Sem fornecedor</option>' +
      db.fornecedores.map(function (f) { return '<option value="' + e(f.id) + '"' + (f.id === p.fornecedorId ? " selected" : "") + ">" + e(f.nome) + "</option>"; }).join("") +
      "</select></div>" +
      "</div></div></section>" +
      "</div>" +

      // coluna lateral
      '<div class="grelha-admin">' +
      '<section class="cartao"><div class="cartao__topo"><h2>Visibilidade</h2></div><div class="cartao__corpo interruptores">' +
      interruptor("ativo", "Visível na loja", p.ativo !== false) +
      interruptor("destaque", "Destaque", p.destaque, "Aparece em “Destaques” na página inicial") +
      interruptor("novo", "Novidade", p.novo, "Mostra a etiqueta “Novo”") +
      "</div></section>" +

      '<section class="cartao"><div class="cartao__topo"><h2>Fotos</h2><span class="galeria-admin__contador" id="contador-fotos"></span></div><div class="cartao__corpo">' +
      '<div class="galeria-admin" id="galeria"></div>' +
      '<div class="grelha-admin" style="gap:10px;margin-top:14px">' +
      '<label class="btn-adm" style="cursor:pointer;justify-content:center" id="botao-fotos">' + ic.carregar + ' Adicionar fotos<input type="file" accept="image/jpeg,image/png,image/webp" id="f-ficheiro" multiple hidden></label>' +
      '<div class="campo"><label for="f-imagem">ou endereço de uma foto (URL)</label><div class="galeria-admin__url"><input id="f-imagem" placeholder="https://…">' +
      '<button type="button" class="btn-adm" data-juntar-url>Adicionar</button></div></div>' +
      "</div>" +
      '<p class="campo__ajuda" style="margin:12px 0 0">A <strong>primeira</strong> foto é a principal (aparece na loja). Use as setas para mudar a ordem. Até ' + MAX_FOTOS + ' fotos; cada uma é reduzida antes de ser enviada.</p>' +
      "</div></section>" +

      '<section class="cartao"><div class="cartao__topo"><h2>Para quem</h2></div><div class="cartao__corpo grelha-admin" style="gap:14px">' +
      chips("publico", RJS.publicos, p.publico || []) +
      '<div id="bloco-idades"><div class="campo__ajuda" style="margin-bottom:8px">Idades (só para criança)</div>' + chips("idades", RJS.idades, p.idades || []) + "</div>" +
      "</div></section>" +
      "</div>" +
      "</div>" +

      '<div class="cartao form-admin__rodape">' +
      (editar ? '<button type="button" class="btn-adm btn-adm--perigo" data-apagar style="margin-right:auto">' + ic.apagar + " Apagar</button>" : "") +
      '<a class="btn-adm" href="produtos.html">Cancelar</a>' +
      '<button type="submit" class="btn-adm btn-adm--primario">' + (editar ? "Guardar alterações" : "Adicionar produto") + "</button>" +
      "</div>" +
      "</form>";

    var form = document.getElementById("form-produto");

    /* --- margem em tempo real --- */
    function atualizarMargem() {
      var preco = Number(form.preco.value) || 0;
      var custo = Number(form.custo.value) || 0;
      var lucro = preco - custo;
      var pct = preco && custo ? Math.round((lucro / preco) * 100) : null;
      document.getElementById("margem").innerHTML =
        "<div><span>Lucro por unidade</span><strong>" + (custo ? RJSA.preco(lucro) : "—") + "</strong></div>" +
        "<div><span>Margem</span><strong>" + (pct == null ? "—" : pct + "%") + "</strong></div>" +
        "<div><span>Desconto mostrado</span><strong>" +
        (Number(form.precoAntigo.value) > preco && preco ? "-" + Math.round((1 - preco / Number(form.precoAntigo.value)) * 100) + "%" : "—") + "</strong></div>";
    }

    /* --- tamanhos --- */
    var caixaEtq = document.getElementById("etiquetas");
    var campoTam = document.getElementById("f-tamanho");
    function desenharTamanhos() {
      caixaEtq.querySelectorAll(".etq").forEach(function (x) { x.remove(); });
      tamanhos.forEach(function (t) {
        var span = document.createElement("span");
        span.className = "etq";
        span.innerHTML = e(t) + '<button type="button" aria-label="Remover ' + e(t) + '" data-tirar="' + e(t) + '">×</button>';
        caixaEtq.insertBefore(span, campoTam);
      });
    }
    function juntarTamanho(valor) {
      valor.split(/[,;\s]+/).forEach(function (t) {
        t = t.trim().toUpperCase();
        if (t && tamanhos.indexOf(t) === -1) tamanhos.push(t);
      });
      desenharTamanhos();
    }
    campoTam.addEventListener("keydown", function (ev) {
      if ((ev.key === "Enter" || ev.key === ",") && campoTam.value.trim()) {
        ev.preventDefault();
        juntarTamanho(campoTam.value);
        campoTam.value = "";
      } else if (ev.key === "Backspace" && !campoTam.value && tamanhos.length) {
        tamanhos.pop();
        desenharTamanhos();
      }
    });
    campoTam.addEventListener("blur", function () {
      if (campoTam.value.trim()) {
        juntarTamanho(campoTam.value);
        campoTam.value = "";
      }
    });
    caixaEtq.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-tirar]");
      if (b) {
        tamanhos = tamanhos.filter(function (t) { return t !== b.getAttribute("data-tirar"); });
        desenharTamanhos();
      } else {
        campoTam.focus();
      }
    });

    /* --- cores --- */
    function pintarAmostras(raiz) {
      raiz.querySelectorAll("[data-hex].botao-cor__amostra, [data-hex].cores-admin__amostra").forEach(function (s) {
        s.style.background = s.getAttribute("data-hex");
      });
    }
    function desenharCores() {
      var caixa = document.getElementById("cores-escolhidas");
      caixa.innerHTML = cores.length ? cores.map(function (c, i) {
        return '<span class="cores-admin__cor">' +
          (c.hex ? '<span class="cores-admin__amostra" data-hex="' + e(c.hex) + '"></span>' : "") +
          e(c.nome) + '<button type="button" data-tirar-cor="' + i + '" aria-label="Remover ' + e(c.nome) + '">×</button></span>';
      }).join("") : '<span class="cores-admin__vazio">Sem cores (o cliente não escolhe cor)</span>';
      pintarAmostras(caixa);
    }
    function juntarCor(nome, hex) {
      nome = String(nome || "").trim().replace(/\s+/g, " ");
      if (!nome) return;
      nome = nome.charAt(0).toUpperCase() + nome.slice(1);
      if (cores.some(function (c) { return c.nome.toLowerCase() === nome.toLowerCase(); })) {
        RJSA.aviso("A cor " + nome + " já está na lista.", "erro");
        return;
      }
      if (cores.length >= 20) {
        RJSA.aviso("No máximo 20 cores por produto.", "erro");
        return;
      }
      cores.push({ nome: nome, hex: /^#[0-9a-fA-F]{6}$/.test(hex || "") ? hex : "" });
      desenharCores();
    }
    document.getElementById("f-cor-nome").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
        ev.preventDefault();
        juntarCor(ev.target.value, document.getElementById("f-cor-hex").value);
        ev.target.value = "";
      }
    });

    /* --- fotos (galeria) --- */
    function desenharFotos() {
      var galeria = document.getElementById("galeria");
      var html = fotos.map(function (url, i) {
        return '<div class="galeria-admin__foto">' +
          '<img src="' + e(RJSA.img(url)) + '" alt="Foto ' + (i + 1) + '" data-falha="esconder">' +
          (i === 0 ? '<span class="galeria-admin__principal">Principal</span>' : "") +
          '<div class="galeria-admin__acoes">' +
          '<button type="button" data-mover="' + i + '" data-passo="-1" aria-label="Mover a foto ' + (i + 1) + ' para trás"' + (i === 0 ? " disabled" : "") + ">‹</button>" +
          (i > 0 ? '<button type="button" data-principal="' + i + '" aria-label="Tornar a foto ' + (i + 1) + ' principal" title="Tornar principal">★</button>' : "") +
          '<button type="button" data-mover="' + i + '" data-passo="1" aria-label="Mover a foto ' + (i + 1) + ' para a frente"' + (i === fotos.length - 1 ? " disabled" : "") + ">›</button>" +
          '<button type="button" data-tirar-foto="' + i + '" aria-label="Remover a foto ' + (i + 1) + '" title="Remover">×</button>' +
          "</div></div>";
      }).join("");
      for (var k = 0; k < aEnviar; k++) html += '<div class="galeria-admin__foto galeria-admin__foto--a-enviar">A enviar…</div>';
      if (!fotos.length && !aEnviar) html = '<div class="galeria-admin__vazio">Ainda sem fotos</div>';
      galeria.innerHTML = html;
      document.getElementById("contador-fotos").textContent = fotos.length + " / " + MAX_FOTOS;
      document.getElementById("botao-fotos").classList.toggle("desativado", fotos.length + aEnviar >= MAX_FOTOS);
    }

    function lugaresLivres() {
      return MAX_FOTOS - fotos.length - aEnviar;
    }

    /** Reduz a foto no navegador e devolve uma Promise com o canvas */
    function reduzir(ficheiro, lado) {
      return new Promise(function (resolver, rejeitar) {
        var leitor = new FileReader();
        leitor.onerror = function () { rejeitar(new Error("Não foi possível ler o ficheiro.")); };
        leitor.onload = function () {
          var img = new Image();
          img.onerror = function () { rejeitar(new Error("O ficheiro não é uma imagem válida.")); };
          img.onload = function () {
            var escala = Math.min(1, lado / Math.max(img.width, img.height));
            var tela = document.createElement("canvas");
            tela.width = Math.round(img.width * escala);
            tela.height = Math.round(img.height * escala);
            tela.getContext("2d").drawImage(img, 0, 0, tela.width, tela.height);
            resolver(tela);
          };
          img.src = leitor.result;
        };
        leitor.readAsDataURL(ficheiro);
      });
    }

    function enviarFoto(ficheiro) {
      if (!RJSA.modoApi) {
        // demonstração sem servidor: fica no próprio produto (neste navegador), mais pequena
        return reduzir(ficheiro, 900).then(function (tela) { return tela.toDataURL("image/jpeg", 0.78); });
      }
      // com servidor: 1600 px chega para o zoom da página do produto
      return reduzir(ficheiro, 1600).then(function (tela) {
        return new Promise(function (resolver) { tela.toBlob(resolver, "image/jpeg", 0.85); });
      }).then(function (blob) {
        var dados = new FormData();
        dados.append("foto", blob, "foto.jpg");
        return fetch("/api/admin/uploads", { method: "POST", body: dados, credentials: "same-origin" });
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok) throw new Error(j.erro || "Falhou o envio.");
          return j.url;
        });
      });
    }

    document.getElementById("f-ficheiro").addEventListener("change", function (ev) {
      var lista = Array.prototype.slice.call(ev.target.files || []);
      ev.target.value = "";
      if (!lista.length) return;
      var livres = lugaresLivres();
      if (lista.length > livres) {
        RJSA.aviso(livres > 0 ? "Só cabem mais " + livres + " foto(s). As restantes ficaram de fora." : "Já tem " + MAX_FOTOS + " fotos. Remova alguma primeiro.", "erro");
        lista = lista.slice(0, Math.max(0, livres));
      }
      if (!lista.length) return;
      aEnviar += lista.length;
      desenharFotos();
      var falhas = 0;
      // uma de cada vez, para manter a ordem escolhida
      lista.reduce(function (fila, ficheiro) {
        return fila.then(function () {
          return enviarFoto(ficheiro).then(function (url) {
            fotos.push(url);
          }).catch(function (erro) {
            falhas++;
            RJSA.aviso("Uma foto não foi enviada: " + erro.message, "erro");
          }).then(function () {
            aEnviar--;
            desenharFotos();
          });
        });
      }, Promise.resolve()).then(function () {
        if (lista.length > falhas) RJSA.aviso((lista.length - falhas) + " foto(s) adicionada(s). Não se esqueça de guardar.");
      });
    });

    function juntarUrl() {
      var campo = document.getElementById("f-imagem");
      var url = campo.value.trim();
      if (!url) return;
      if (!/^https:\/\//.test(url)) {
        RJSA.aviso("Use um endereço que comece por https://", "erro");
        return;
      }
      if (lugaresLivres() <= 0) {
        RJSA.aviso("Já tem " + MAX_FOTOS + " fotos. Remova alguma primeiro.", "erro");
        return;
      }
      fotos.push(url);
      campo.value = "";
      desenharFotos();
    }
    document.getElementById("f-imagem").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
        ev.preventDefault();
        juntarUrl();
      }
    });

    /* --- idades só para criança --- */
    function atualizarIdades() {
      var crianca = form.querySelector('input[name="publico"][value="crianca"]').checked;
      document.getElementById("bloco-idades").style.opacity = crianca ? "1" : "0.45";
      form.querySelectorAll('input[name="idades"]').forEach(function (i) { i.disabled = !crianca; });
    }

    /* --- pré-visualização da descrição (o mesmo formatador da loja) --- */
    function atualizarPrevia() {
      var texto = form.descricao.value;
      document.getElementById("previa-resumo").textContent = RJS.resumoDescricao(texto) || "(sem resumo)";
      document.getElementById("previa-descricao").innerHTML = texto.trim() ? RJS.formatarDescricao(texto) : "<p>Sem descrição.</p>";
    }

    form.addEventListener("input", function (ev) {
      if (ev.target.name === "descricao") atualizarPrevia();
      if (["preco", "custo", "precoAntigo"].indexOf(ev.target.name) > -1) atualizarMargem();
      if (ev.target.name === "publico") atualizarIdades();
      var b = ev.target.closest(".campo.invalido");
      if (b) b.classList.remove("invalido");
    });

    form.addEventListener("click", function (ev) {
      var pr = ev.target.closest("[data-preset]");
      if (pr) {
        tamanhos = PRESETS[pr.getAttribute("data-preset")].slice();
        desenharTamanhos();
      }
      if (ev.target.closest("[data-intervalo-calcado]")) {
        var de = Math.round(Number(document.getElementById("calcado-de").value));
        var ate = Math.round(Number(document.getElementById("calcado-ate").value));
        if (!(de >= 5 && de <= 50 && ate >= 5 && ate <= 50)) {
          RJSA.aviso("Escolha números de calçado entre 5 e 50.", "erro");
          return;
        }
        if (de > ate) { var troca = de; de = ate; ate = troca; }
        tamanhos = [];
        for (var n = de; n <= ate; n++) tamanhos.push(String(n));
        desenharTamanhos();
        RJSA.aviso("Tamanhos do " + de + " ao " + ate + " (" + tamanhos.length + " números).");
      }
      var rapida = ev.target.closest("[data-cor-rapida]");
      if (rapida) juntarCor(rapida.getAttribute("data-cor-rapida"), rapida.getAttribute("data-hex"));
      if (ev.target.closest("[data-juntar-cor]")) {
        var campoCor = document.getElementById("f-cor-nome");
        juntarCor(campoCor.value, document.getElementById("f-cor-hex").value);
        campoCor.value = "";
      }
      var tirarCor = ev.target.closest("[data-tirar-cor]");
      if (tirarCor) {
        cores.splice(Number(tirarCor.getAttribute("data-tirar-cor")), 1);
        desenharCores();
      }
      var mover = ev.target.closest("[data-mover]");
      if (mover) {
        var de = Number(mover.getAttribute("data-mover"));
        var para = de + Number(mover.getAttribute("data-passo"));
        if (para >= 0 && para < fotos.length) {
          fotos.splice(para, 0, fotos.splice(de, 1)[0]);
          desenharFotos();
        }
      }
      var principal = ev.target.closest("[data-principal]");
      if (principal) {
        fotos.unshift(fotos.splice(Number(principal.getAttribute("data-principal")), 1)[0]);
        desenharFotos();
      }
      var tirar = ev.target.closest("[data-tirar-foto]");
      if (tirar) {
        fotos.splice(Number(tirar.getAttribute("data-tirar-foto")), 1);
        desenharFotos();
      }
      if (ev.target.closest("[data-juntar-url]")) juntarUrl();
      if (ev.target.closest("[data-apagar]")) {
        RJSA.confirmar({ titulo: "Apagar produto", texto: "Apagar \"" + p.nome + "\"? Esta ação não pode ser desfeita.", botao: "Apagar", perigo: true })
          .then(function (sim) {
            if (!sim) return;
            db.produtos = db.produtos.filter(function (x) { return x !== produto; });
            RJSA.db.guardar().then(function (ok) {
              if (!ok) return;
              RJSA.flash("Produto apagado.");
              location.href = "produtos.html";
            });
          });
      }
    });

    /* --- guardar --- */
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (aEnviar) {
        RJSA.aviso("Aguarde: ainda há fotos a ser enviadas.", "erro");
        return;
      }
      var marcados = function (nome) {
        return Array.prototype.map.call(form.querySelectorAll('input[name="' + nome + '"]:checked'), function (i) { return i.value; });
      };
      var preco = Number(form.preco.value);
      var antigo = form.precoAntigo.value === "" ? null : Number(form.precoAntigo.value);

      var erros = [];
      if (!form.nome.value.trim()) erros.push("nome");
      if (!form.categoria.value) erros.push("categoria");
      if (!preco || preco <= 0) erros.push("preco");
      if (antigo !== null && antigo <= preco) erros.push("precoAntigo");
      form.querySelectorAll(".campo.invalido").forEach(function (c) { c.classList.remove("invalido"); });
      if (erros.length) {
        erros.forEach(function (c) { form.querySelector('[data-campo="' + c + '"]').classList.add("invalido"); });
        form.querySelector('[data-campo="' + erros[0] + '"]').scrollIntoView({ behavior: "smooth", block: "center" });
        RJSA.aviso("Corrija os campos assinalados.", "erro");
        return;
      }

      if (campoTam.value.trim()) juntarTamanho(campoTam.value);
      var publico = marcados("publico");

      var dados = {
        nome: form.nome.value.trim(),
        categoria: form.categoria.value,
        sku: form.sku.value.trim(),
        descricao: form.descricao.value.trim(),
        preco: preco,
        precoAntigo: antigo || undefined,
        custo: form.custo.value === "" ? null : Number(form.custo.value),
        stock: form.stock.value === "" ? 0 : Number(form.stock.value),
        fornecedorId: form.fornecedorId.value,
        tamanhos: tamanhos.slice(),
        cores: cores.slice(),
        publico: publico,
        idades: publico.indexOf("crianca") > -1 ? marcados("idades") : [],
        imagem: fotos[0] || "",
        imagens: fotos.slice(),
        ativo: form.ativo.checked,
        destaque: form.destaque.checked,
        novo: form.novo.checked
      };

      if (produto) {
        Object.assign(produto, dados);
        if (!dados.precoAntigo) delete produto.precoAntigo;
      } else {
        dados.id = idUnico(db, RJSA.slug(dados.nome));
        if (!dados.sku) dados.sku = "RJS-" + String(db.produtos.length + 1).padStart(3, "0");
        db.produtos.push(dados);
      }
      var botaoGuardar = form.querySelector('button[type="submit"]');
      botaoGuardar.disabled = true;
      RJSA.db.guardar().then(function (ok) {
        botaoGuardar.disabled = false;
        if (!ok) return;
        RJSA.flash(produto ? "Alterações guardadas." : "Produto adicionado.");
        location.href = "produtos.html";
      });
    });

    desenharTamanhos();
    desenharCores();
    pintarAmostras(document.getElementById("form-produto"));
    desenharFotos();
    atualizarPrevia();
    atualizarMargem();
    atualizarIdades();
  }
})();
