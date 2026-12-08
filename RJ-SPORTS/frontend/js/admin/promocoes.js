/* ==========================================================
   RJ SPORTS — Admin: promoções com prazo
   Ex.: −20% em Camisolas de sexta a domingo. Durante o prazo,
   a loja mostra o preço baixo, o preço riscado, o selo −20%
   e quanto tempo falta. No fim, os preços voltam sozinhos.
   O preço é sempre calculado no servidor (também no checkout).
   ========================================================== */

(function () {
  var conteudo = RJSA.montar({ pagina: "promocoes", titulo: "Promoções" });
  if (!conteudo) return;

  var e = RJSA.e;
  var ic = RJSA.icones;
  var db = RJSA.db.obter();
  var lista = [];

  if (!RJSA.modoApi) {
    conteudo.innerHTML = '<div class="alerta alerta--info">' + ic.info +
      "<div><strong>Disponível com o servidor</strong>As promoções com prazo são guardadas no servidor e aplicadas a todos os clientes ao mesmo tempo.</div></div>";
    return;
  }

  /* ---------- Datas: o campo datetime-local usa a hora deste computador ---------- */
  function paraCampo(iso) {
    var d = new Date(iso);
    var p = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":" + p(d.getMinutes());
  }

  function dataHora(iso) {
    return new Date(iso).toLocaleString("pt-PT", { weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  }

  // sugestão para uma promoção nova: começa agora, acaba domingo às 23:59
  function predefinidos() {
    var agora = new Date();
    var fim = new Date(agora);
    fim.setDate(agora.getDate() + ((7 - agora.getDay()) % 7));
    fim.setHours(23, 59, 0, 0);
    if (fim <= agora) fim.setDate(fim.getDate() + 7);
    return { inicio: paraCampo(agora.toISOString()), fim: paraCampo(fim.toISOString()), percentagem: 20, alvo: "todos", ativa: true };
  }

  function estado(p) {
    var agora = Date.now();
    if (!p.ativa) return { texto: "Desligada", classe: "inativo" };
    if (new Date(p.inicio).getTime() > agora) return { texto: "Agendada", classe: "aviso" };
    if (new Date(p.fim).getTime() <= agora) return { texto: "Terminada", classe: "inativo" };
    return { texto: "A decorrer", classe: "ativo" };
  }

  function nomeCategoria(id) {
    var c = db.categorias.filter(function (x) { return x.id === id; })[0];
    return c ? c.nome : id;
  }

  function textoAlvo(p) {
    if (p.alvo === "categoria") return "Categoria: " + e(nomeCategoria(p.categoriaId));
    if (p.alvo === "produtos") return p.produtos.length + " produto" + (p.produtos.length === 1 ? "" : "s");
    return "Todos os produtos";
  }

  function desenhar() {
    var aDecorrer = lista.filter(function (p) { return estado(p).texto === "A decorrer"; }).length;
    var linhas = lista.map(function (p) {
      var s = estado(p);
      return "<tr>" +
        "<td><strong>" + e(p.nome) + "</strong></td>" +
        '<td class="num"><strong style="color:var(--cor-promo, #e11d48)">−' + p.percentagem + "%</strong></td>" +
        "<td>" + textoAlvo(p) + "</td>" +
        "<td>" + e(dataHora(p.inicio)) + " → " + e(dataHora(p.fim)) + "</td>" +
        '<td><span class="estado estado--' + s.classe + '">' + s.texto + "</span></td>" +
        '<td class="acoes">' +
        '<button class="btn-icone" data-editar="' + p.id + '" aria-label="Editar">' + ic.editar + "</button>" +
        '<button class="btn-icone btn-icone--perigo" data-apagar="' + p.id + '" aria-label="Apagar">' + ic.apagar + "</button>" +
        "</td></tr>";
    }).join("");

    conteudo.innerHTML =
      '<div class="alerta alerta--info">' + ic.info + "<div><strong>Como funciona</strong>" +
      "Durante o prazo, a loja mostra o preço com desconto, o preço antigo riscado, o selo −%, e quanto tempo falta. " +
      "No fim, os preços voltam ao normal sozinhos. Se duas promoções apanharem o mesmo produto, vale a maior. " +
      (aDecorrer ? "<br><strong style=\"display:inline\">" + aDecorrer + " a decorrer agora.</strong>" : "") + "</div></div>" +
      '<div class="ferramentas"><div class="ferramentas__direita">' +
      '<button class="btn-adm btn-adm--primario" data-nova>' + ic.mais + " Nova promoção</button></div></div>" +
      '<div class="cartao"><div class="tabela-caixa"><table class="tabela"><thead><tr>' +
      '<th>Promoção</th><th class="num">Desconto</th><th>Produtos</th><th>Prazo</th><th>Estado</th><th class="acoes"></th>' +
      "</tr></thead><tbody>" +
      (linhas || '<tr><td colspan="6" class="vazio-tabela">Ainda não há promoções.</td></tr>') +
      "</tbody></table></div></div>";
  }

  function editar(item) {
    var valores = item
      ? Object.assign({}, item, { inicio: paraCampo(item.inicio), fim: paraCampo(item.fim) })
      : predefinidos();
    var produtos = db.produtos.filter(function (p) { return p.ativo !== false; })
      .sort(function (a, b) { return a.nome.localeCompare(b.nome, "pt"); });

    RJSA.janelaFormulario({
      titulo: item ? "Editar promoção" : "Nova promoção",
      valores: valores,
      campos: [
        { id: "nome", rotulo: "Nome", obrigatorio: true, inteiro: true, placeholder: "Ex.: Fim de semana desportivo",
          ajuda: "Só para si — não aparece na loja." },
        { id: "percentagem", rotulo: "Desconto", tipo: "number", min: 1, sufixo: "%", obrigatorio: true,
          validar: function (v) { return v >= 1 && v <= 90 && Math.round(v) === v; }, erro: "Entre 1% e 90%." },
        { id: "alvo", rotulo: "Em que produtos", tipo: "select", obrigatorio: true, opcoes: [
          { valor: "todos", texto: "Todos os produtos" },
          { valor: "categoria", texto: "Uma categoria" },
          { valor: "produtos", texto: "Produtos escolhidos" }
        ] },
        { id: "categoriaId", rotulo: "Categoria", tipo: "select", obrigatorio: true,
          opcoes: db.categorias.map(function (c) { return { valor: c.id, texto: c.nome }; }),
          mostrarSe: function (v) { return v.alvo === "categoria"; } },
        { id: "produtos", rotulo: "Produtos", tipo: "multi", obrigatorio: true, inteiro: true,
          opcoes: produtos.map(function (p) { return { valor: p.id, texto: p.nome + " — " + RJSA.preco(p.preco) }; }),
          erro: "Escolha pelo menos um produto.",
          mostrarSe: function (v) { return v.alvo === "produtos"; } },
        { id: "inicio", rotulo: "Começa", tipo: "datetime-local", obrigatorio: true },
        { id: "fim", rotulo: "Termina", tipo: "datetime-local", obrigatorio: true,
          validar: function (v, r) { return !r.inicio || v > r.inicio; }, erro: "Tem de terminar depois de começar." },
        { id: "ativa", rotulo: "Promoção ligada", tipo: "interruptor", padrao: true, inteiro: true }
      ]
    }).then(function (r) {
      if (!r) return;
      var corpo = {
        nome: r.nome,
        percentagem: r.percentagem,
        alvo: r.alvo,
        categoriaId: r.categoriaId || "",
        produtos: r.produtos || [],
        inicio: new Date(r.inicio).toISOString(),
        fim: new Date(r.fim).toISOString(),
        ativa: r.ativa
      };
      RJS.api("/admin/promocoes" + (item ? "/" + item.id : ""), { metodo: item ? "PUT" : "POST", corpo: corpo })
        .then(function () {
          RJSA.aviso(item ? "Promoção atualizada. A loja atualiza em cerca de 1 minuto." : "Promoção criada. A loja atualiza em cerca de 1 minuto.");
          carregar();
        })
        .catch(function (err) { RJSA.aviso(err.message, "erro"); });
    });
  }

  function carregar() {
    return RJS.api("/admin/promocoes").then(function (r) { lista = r || []; desenhar(); })
      .catch(function (err) { conteudo.innerHTML = '<div class="alerta">' + ic.aviso + "<div>" + e(err.message) + "</div></div>"; });
  }

  conteudo.addEventListener("click", function (ev) {
    if (ev.target.closest("[data-nova]")) return editar(null);
    var be = ev.target.closest("[data-editar]");
    if (be) return editar(lista.filter(function (p) { return String(p.id) === be.getAttribute("data-editar"); })[0]);
    var ba = ev.target.closest("[data-apagar]");
    if (ba) {
      var item = lista.filter(function (p) { return String(p.id) === ba.getAttribute("data-apagar"); })[0];
      RJSA.confirmar({ titulo: "Apagar promoção", texto: "Apagar \"" + item.nome + "\"? Se estiver a decorrer, os preços voltam ao normal.", botao: "Apagar", perigo: true })
        .then(function (sim) {
          if (!sim) return;
          RJS.api("/admin/promocoes/" + item.id, { metodo: "DELETE" })
            .then(function () { RJSA.aviso("Promoção apagada."); carregar(); })
            .catch(function (err) { RJSA.aviso(err.message, "erro"); });
        });
    }
  });

  conteudo.innerHTML = '<p class="campo__ajuda">A carregar…</p>';
  carregar();
})();
