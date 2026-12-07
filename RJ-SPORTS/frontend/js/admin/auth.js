/* ==========================================================
   RJ SPORTS — Admin: autenticação
   ----------------------------------------------------------
   COM SERVIDOR (window.RJSA_API, vindo de /api/admin/dados.js):
     o login é feito no servidor, que guarda a sessão num cookie
     protegido (httpOnly). A palavra-passe é verificada com bcrypt.
   SEM SERVIDOR: só em localhost (ver RJS.local em js/produtos.js),
     como DEMONSTRAÇÃO do design — sem palavra-passe nenhuma no
     código e sem dados reais. Num site público sem servidor o
     painel não abre (nunca há um "login local" de recurso).
   ========================================================== */

window.RJSA = window.RJSA || {};

RJSA.auth = (function () {
  var API = !!window.RJSA_API;

  /* ==========================================================
     COM SERVIDOR
     ========================================================== */
  if (API) {
    var dados = window.RJSA_DADOS; // null quando não há sessão

    return {
      api: true,
      conta: function () {
        return Promise.resolve(dados ? dados.conta : null);
      },
      sessao: function () {
        return dados ? { nome: dados.conta.nome, email: dados.conta.email } : null;
      },
      entrar: function (email, palavraPasse, armadilha) {
        return RJS.api("/auth/entrar", {
          metodo: "POST",
          protegido: true,
          armadilha: armadilha,
          corpo: { email: email, palavraPasse: palavraPasse }
        })
          .then(function () { return true; })
          .catch(function (erro) {
            if (erro.estado === 401 || erro.estado === 400) return false;
            throw erro;
          });
      },
      sair: function () {
        RJS.api("/auth/sair", { metodo: "POST" }).catch(function () {}).then(function () {
          location.href = "login.html";
        });
      },
      exigir: function () {
        if (dados) return true;
        var pagina = location.pathname.split("/").pop() + location.search;
        location.replace("login.html?voltar=" + encodeURIComponent(pagina));
        return false;
      },
      alterarPalavraPasse: function (atual, nova) {
        return RJS.api("/auth/palavra-passe", { metodo: "PUT", corpo: { atual: atual, nova: nova } })
          .then(function (conta) {
            dados.conta = conta;
            return true;
          })
          .catch(function (erro) {
            if (erro.estado === 400) return false;
            throw erro;
          });
      },
      alterarDados: function (nome, email) {
        return RJS.api("/auth/conta", { metodo: "PUT", corpo: { nome: nome, email: email } }).then(function (conta) {
          dados.conta = conta;
          return conta;
        });
      }
    };
  }

  /* ==========================================================
     SEM SERVIDOR
     ========================================================== */
  var CHAVE_SESSAO = "rjs_admin_sessao";

  // limpa a conta local antiga (tinha palavra-passe guardada no navegador)
  try { localStorage.removeItem("rjs_admin_conta"); } catch (e) { /* ignora */ }

  function lerSessao() {
    try {
      return JSON.parse(sessionStorage.getItem(CHAVE_SESSAO) || "null");
    } catch (e) {
      return null;
    }
  }

  function guardarSessao(valor) {
    try {
      if (valor) sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(valor));
      else sessionStorage.removeItem(CHAVE_SESSAO);
    } catch (e) {
      /* sem armazenamento disponível */
    }
  }

  var DEMO = { nome: "Demonstração", email: "demo@localhost", inicial: false };

  function conta() {
    return Promise.resolve(RJS.local ? DEMO : null);
  }

  // Site público sem servidor: não há sessão possível
  function sessao() {
    return RJS.local ? lerSessao() : null;
  }

  function entrar() {
    if (!RJS.local) {
      return Promise.reject(new Error("O servidor do painel não respondeu. Tente novamente daqui a pouco."));
    }
    guardarSessao({ nome: DEMO.nome, email: DEMO.email, desde: new Date().toISOString() });
    return Promise.resolve(true);
  }

  function sair() {
    guardarSessao(null);
    location.href = "login.html";
  }

  /** Redireciona para o login se não houver sessão */
  function exigir() {
    if (sessao()) return true;
    var pagina = location.pathname.split("/").pop() + location.search;
    location.replace("login.html?voltar=" + encodeURIComponent(pagina));
    return false;
  }

  // Na demonstração não há palavra-passe para mudar
  function alterarPalavraPasse() {
    return Promise.resolve(true);
  }

  function alterarDados(nome, email) {
    return Promise.resolve({ nome: nome, email: email, inicial: false });
  }

  return {
    api: false,
    conta: conta,
    sessao: sessao,
    entrar: entrar,
    sair: sair,
    exigir: exigir,
    alterarPalavraPasse: alterarPalavraPasse,
    alterarDados: alterarDados
  };
})();

/* ---------- Página de login ---------- */
(function () {
  var form = document.getElementById("form-login");
  if (!form) return;

  // Já tem sessão? Vai direto para o painel
  if (RJSA.auth.sessao()) {
    location.replace("dashboard.html");
    return;
  }

  var erro = document.getElementById("login-erro");
  var botao = form.querySelector('button[type="submit"]');
  RJS.prepararProtecao();

  if (!RJSA.auth.api && RJS.local) {
    var nota = document.createElement("p");
    nota.className = "login__nota";
    nota.textContent = "Modo de demonstração (sem servidor): escreva qualquer email e palavra-passe. Os dados ficam só neste navegador.";
    form.insertBefore(nota, form.firstChild);
  }

  function falhou(mensagem) {
    erro.textContent = mensagem || "Email ou palavra-passe incorretos.";
    erro.hidden = false;
    botao.disabled = false;
    botao.textContent = "Entrar";
    form.palavraPasse.value = "";
    form.palavraPasse.focus();
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    erro.hidden = true;
    botao.disabled = true;
    botao.textContent = "A entrar…";

    RJSA.auth.entrar(form.email.value, form.palavraPasse.value, form.website ? form.website.value : "").then(function (ok) {
      if (!ok) return falhou();
      var voltar = new URLSearchParams(location.search).get("voltar");
      // só aceita páginas do próprio painel
      location.href = voltar && /^[a-z-]+\.html(\?.*)?$/.test(voltar) ? voltar : "dashboard.html";
    }).catch(function (e) {
      falhou(e.message);
    });
  });
})();

/* ---------- Mostrar / esconder a palavra-passe (o "olhinho") ----------
   Acrescenta um botão a todos os campos de palavra-passe do painel
   (login e Configurações), incluindo os que aparecem depois. */
(function () {
  var OLHO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  var OLHO_FECHADO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 6.1A10.4 10.4 0 0 1 12 6c6.4 0 10 6 10 6a17.6 17.6 0 0 1-3 3.6M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7a10 10 0 0 0 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';

  function acrescentar(campo) {
    if (campo.dataset.olho) return;
    campo.dataset.olho = "1";
    var caixa = document.createElement("div");
    caixa.className = "campo-senha";
    campo.parentNode.insertBefore(caixa, campo);
    caixa.appendChild(campo);
    var botao = document.createElement("button");
    botao.type = "button";
    botao.className = "campo-senha__olho";
    botao.setAttribute("aria-label", "Mostrar a palavra-passe");
    botao.setAttribute("aria-pressed", "false");
    botao.innerHTML = OLHO;
    caixa.appendChild(botao);
    botao.addEventListener("click", function () {
      var mostrar = campo.type === "password";
      campo.type = mostrar ? "text" : "password";
      botao.innerHTML = mostrar ? OLHO_FECHADO : OLHO;
      botao.setAttribute("aria-label", mostrar ? "Esconder a palavra-passe" : "Mostrar a palavra-passe");
      botao.setAttribute("aria-pressed", String(mostrar));
      // mantém o cursor no campo, no fim do texto
      campo.focus({ preventScroll: true });
      var fim = campo.value.length;
      try { campo.setSelectionRange(fim, fim); } catch (e) { /* ignora */ }
    });
  }

  function procurar(raiz) {
    (raiz.querySelectorAll ? raiz : document).querySelectorAll('input[type="password"]').forEach(acrescentar);
  }

  procurar(document);
  if ("MutationObserver" in window) {
    new MutationObserver(function (mudancas) {
      mudancas.forEach(function (m) {
        m.addedNodes.forEach(function (n) { if (n.nodeType === 1) procurar(n); });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  // ao enviar o formulário, a palavra-passe volta a ficar escondida
  document.addEventListener("submit", function (ev) {
    ev.target.querySelectorAll && ev.target.querySelectorAll(".campo-senha input").forEach(function (c) {
      if (c.type === "text") {
        c.type = "password";
        var b = c.parentNode.querySelector(".campo-senha__olho");
        if (b) { b.innerHTML = OLHO; b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", "Mostrar a palavra-passe"); }
      }
    });
  }, true);
})();
