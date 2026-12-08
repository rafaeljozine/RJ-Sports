/* ==========================================================
   RJ SPORTS — Admin: avaliações de clientes
   Publicadas logo (só clientes com encomenda entregue podem
   avaliar). Aqui pode escondê-las da loja ou apagá-las.
   ========================================================== */

(function () {
  var conteudo = RJSA.montar({ pagina: "avaliacoes", titulo: "Avaliações" });
  if (!conteudo) return;

  var e = RJSA.e;
  var ic = RJSA.icones;
  var lista = [];

  if (!RJSA.modoApi) {
    conteudo.innerHTML = '<div class="alerta alerta--info">' + ic.info +
      "<div><strong>Disponível com o servidor</strong>As avaliações são enviadas pelos clientes na página “Acompanhar encomenda” e guardadas no servidor. Na demonstração sem servidor não há avaliações.</div></div>";
    return;
  }

  function estrelas(n) {
    return '<span class="avaliacao-admin__estrelas" aria-label="' + n + ' de 5 estrelas">' + "★★★★★".slice(0, n) +
      '<span class="avaliacao-admin__vazias">' + "★★★★★".slice(n) + "</span></span>";
  }

  function desenhar() {
    var visiveis = lista.filter(function (a) { return a.visivel; });
    var media = visiveis.length ? visiveis.reduce(function (s, a) { return s + a.estrelas; }, 0) / visiveis.length : 0;
    conteudo.innerHTML =
      '<div class="kpis" style="margin-bottom:20px">' +
      '<div class="cartao kpi"><div class="kpi__rotulo">' + ic.avaliacoes + "Média</div><div class=\"kpi__valor\">" +
      (visiveis.length ? RJS.formatarMedia(media) + " / 5" : "—") + "</div></div>" +
      '<div class="cartao kpi"><div class="kpi__rotulo">' + ic.ver + "Publicadas</div><div class=\"kpi__valor\">" + visiveis.length + "</div></div>" +
      '<div class="cartao kpi"><div class="kpi__rotulo">' + ic.fechar + "Escondidas</div><div class=\"kpi__valor\">" + (lista.length - visiveis.length) + "</div></div>" +
      "</div>" +
      '<div class="cartao"><div class="tabela-caixa"><table class="tabela"><thead><tr>' +
      "<th>Produto</th><th>Avaliação</th><th>Cliente</th><th>Data</th><th>Loja</th><th></th></tr></thead><tbody>" +
      (lista.length ? lista.map(function (a) {
        return "<tr>" +
          '<td><strong>' + e(a.produto) + '</strong><br><small style="color:var(--admin-texto-suave)">' + e(a.encomenda) + "</small></td>" +
          "<td>" + estrelas(a.estrelas) + (a.comentario ? '<div class="avaliacao-admin__texto">' + e(a.comentario) + "</div>" : "") + "</td>" +
          "<td>" + e(a.nome) + "</td>" +
          "<td>" + RJSA.dataHora(a.data) + "</td>" +
          "<td>" + (a.visivel ? '<span class="estado estado--ativo">Visível</span>' : '<span class="estado estado--inativo">Escondida</span>') + "</td>" +
          '<td class="acoes-tabela">' +
          '<button class="btn-adm" data-alternar="' + a.id + '">' + (a.visivel ? "Esconder" : "Mostrar") + "</button> " +
          '<button class="btn-adm btn-adm--perigo" data-apagar-avaliacao="' + a.id + '" aria-label="Apagar">' + ic.apagar + "</button></td>" +
          "</tr>";
      }).join("") : '<tr><td colspan="6" class="vazio-tabela">Ainda não há avaliações. Os clientes podem avaliar em “Acompanhar encomenda” depois de a encomenda estar Entregue.</td></tr>') +
      "</tbody></table></div></div>";
  }

  function carregar() {
    return RJS.api("/admin/avaliacoes").then(function (r) { lista = r || []; desenhar(); })
      .catch(function (erro) { RJSA.aviso("Não foi possível carregar: " + erro.message, "erro"); });
  }

  conteudo.addEventListener("click", function (ev) {
    var alt = ev.target.closest("[data-alternar]");
    if (alt) {
      var a = lista.filter(function (x) { return String(x.id) === alt.getAttribute("data-alternar"); })[0];
      RJS.api("/admin/avaliacoes/" + a.id, { metodo: "PUT", corpo: { visivel: !a.visivel } }).then(function () {
        a.visivel = !a.visivel;
        desenhar();
        RJSA.aviso(a.visivel ? "A avaliação voltou a aparecer na loja." : "Avaliação escondida da loja.");
      }).catch(function (erro) { RJSA.aviso(erro.message, "erro"); });
    }
    var ap = ev.target.closest("[data-apagar-avaliacao]");
    if (ap) {
      RJSA.confirmar({ titulo: "Apagar avaliação", texto: "Apagar esta avaliação? O cliente poderá avaliar outra vez.", botao: "Apagar", perigo: true })
        .then(function (sim) {
          if (!sim) return;
          RJS.api("/admin/avaliacoes/" + ap.getAttribute("data-apagar-avaliacao"), { metodo: "DELETE" })
            .then(function () { RJSA.aviso("Avaliação apagada."); return carregar(); })
            .catch(function (erro) { RJSA.aviso(erro.message, "erro"); });
        });
    }
  });

  conteudo.innerHTML = '<div class="cartao"><div class="vazio-tabela">A carregar…</div></div>';
  carregar();
})();
