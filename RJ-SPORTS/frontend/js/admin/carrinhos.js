/* ==========================================================
   RJ SPORTS — Admin: carrinhos abandonados
   Só aparecem clientes que, no checkout, autorizaram ser
   contactados se não terminassem a encomenda. Desaparecem
   quando o cliente encomenda, e ao fim de 30 dias.
   ========================================================== */

(function () {
  var conteudo = RJSA.montar({ pagina: "carrinhos", titulo: "Carrinhos abandonados" });
  if (!conteudo) return;

  var e = RJSA.e;
  var ic = RJSA.icones;
  var lista = [];
  var MIN_MINUTOS = 30; // antes disto o cliente provavelmente ainda está a encomendar

  if (!RJSA.modoApi) {
    conteudo.innerHTML = '<div class="alerta alerta--info">' + ic.info +
      "<div><strong>Disponível com o servidor</strong>Os carrinhos abandonados são guardados no servidor quando o cliente autoriza no checkout.</div></div>";
    return;
  }

  function minutosDesde(iso) {
    return Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  }

  function quandoTexto(iso) {
    var m = minutosDesde(iso);
    if (m < 60) return "há " + m + " min";
    if (m < 24 * 60) return "há " + Math.round(m / 60) + " h";
    return "há " + Math.round(m / 1440) + " dias";
  }

  function mensagem(c) {
    var primeiro = (c.nome || "").split(" ")[0];
    var artigos = c.itens.map(function (i) {
      return "• " + i.quantidade + "x " + i.nome + (i.tamanho || i.cor ? " (" + RJS.textoVariante(i.tamanho, i.cor) + ")" : "");
    }).join("\n");
    return "Olá " + primeiro + "! Somos a RJ Sports. Vimos que deixou estes artigos no carrinho:\n" + artigos +
      "\n\nTotal: " + RJSA.preco(c.total) + " (+ entrega)\nPrecisa de ajuda para terminar a encomenda? Pagamento só na entrega.";
  }

  function desenhar() {
    var prontos = lista.filter(function (c) { return minutosDesde(c.atualizadoEm) >= MIN_MINUTOS; });
    var recentes = lista.length - prontos.length;
    conteudo.innerHTML =
      '<div class="alerta alerta--info" style="margin-bottom:20px">' + ic.info +
      "<div><strong>Só clientes que autorizaram</strong>Aparecem aqui quem, no checkout, aceitou ser contactado se não terminasse a encomenda. " +
      "Saem da lista quando encomendam, e são apagados sozinhos ao fim de 30 dias." +
      (recentes ? " Há " + recentes + " carrinho(s) com menos de " + MIN_MINUTOS + " minutos (o cliente pode estar ainda a encomendar)." : "") +
      "</div></div>" +
      '<div class="cartao"><div class="tabela-caixa"><table class="tabela"><thead><tr>' +
      "<th>Cliente</th><th>Artigos</th><th class=\"num\">Total</th><th>Atualizado</th><th>Estado</th><th></th></tr></thead><tbody>" +
      (prontos.length ? prontos.map(function (c) {
        return "<tr>" +
          "<td><strong>" + e(c.nome) + "</strong><br><small>" + e(c.telefone) + "</small></td>" +
          "<td>" + c.itens.map(function (i) {
            return e(i.quantidade + "x " + i.nome + (i.tamanho || i.cor ? " (" + RJS.textoVariante(i.tamanho, i.cor) + ")" : ""));
          }).join("<br>") + "</td>" +
          '<td class="num"><strong>' + RJSA.preco(c.total) + "</strong></td>" +
          "<td>" + quandoTexto(c.atualizadoEm) + "</td>" +
          "<td>" + (c.estado === "contactado" ? '<span class="estado estado--ativo">Contactado</span>' : '<span class="estado estado--aviso">Por contactar</span>') + "</td>" +
          '<td class="acoes-tabela">' +
          '<a class="btn-adm btn-adm--whatsapp" target="_blank" rel="noopener" data-contactar="' + e(c.chave) + '" href="' +
          RJSA.linkWhatsapp(c.telefone, mensagem(c)) + '">' + ic.telefone + " WhatsApp</a> " +
          '<button class="btn-adm btn-adm--perigo" data-apagar-carrinho="' + e(c.chave) + '" aria-label="Apagar">' + ic.apagar + "</button></td>" +
          "</tr>";
      }).join("") : '<tr><td colspan="6" class="vazio-tabela">Não há carrinhos abandonados para contactar.</td></tr>') +
      "</tbody></table></div></div>";
  }

  function carregar() {
    return RJS.api("/admin/carrinhos").then(function (r) { lista = r || []; desenhar(); })
      .catch(function (erro) { RJSA.aviso("Não foi possível carregar: " + erro.message, "erro"); });
  }

  conteudo.addEventListener("click", function (ev) {
    var contactar = ev.target.closest("[data-contactar]");
    if (contactar) {
      // abre o WhatsApp (link normal) e marca como contactado
      var chave = contactar.getAttribute("data-contactar");
      RJS.api("/admin/carrinhos/" + encodeURIComponent(chave), { metodo: "PUT", corpo: { estado: "contactado" } })
        .then(function () {
          lista.forEach(function (c) { if (c.chave === chave) c.estado = "contactado"; });
          desenhar();
        }).catch(function () {});
    }
    var ap = ev.target.closest("[data-apagar-carrinho]");
    if (ap) {
      RJSA.confirmar({ titulo: "Apagar carrinho", texto: "Apagar este carrinho da lista?", botao: "Apagar", perigo: true })
        .then(function (sim) {
          if (!sim) return;
          RJS.api("/admin/carrinhos/" + encodeURIComponent(ap.getAttribute("data-apagar-carrinho")), { metodo: "DELETE" })
            .then(function () { RJSA.aviso("Carrinho apagado."); return carregar(); })
            .catch(function (erro) { RJSA.aviso(erro.message, "erro"); });
        });
    }
  });

  conteudo.innerHTML = '<div class="cartao"><div class="vazio-tabela">A carregar…</div></div>';
  carregar();
})();
