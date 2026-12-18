/* UNIR · filtros e cartões de resumo que filtram a lista da própria tela
   - cada filtro tem data-filtro="status1 status2" ("*" = todos)
   - cada linha ou cartão tem data-status="status1 status2"
   - o filtro ativo tem aria-pressed="true"; chips trocam data-on-style/data-off-style, cartões ganham contorno */
(function () {
  var filtros = Array.prototype.slice.call(document.querySelectorAll('[data-filtro]'));
  if (!filtros.length) return;
  var css = '[data-status][hidden]{display:none !important}' +
    '.u-filtro-on{box-shadow:inset 0 0 0 2px currentColor !important}' +
    '.u-vazio{margin:8px 0 0;padding:16px;border-radius:10px;border:1px dashed #9FB4C1;color:#4A5A63;font:500 14px Montserrat,Arial,sans-serif;text-align:center}' +
    ':root[data-theme="dark"] .u-vazio{border-color:#3A5664;color:#A8B9C3}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var linhas = Array.prototype.slice.call(document.querySelectorAll('[data-status]'));
  var temPadrao = filtros.some(function (f) { return f.getAttribute('data-padrao') === 'sim'; });

  function marca(f, on) {
    f.setAttribute('aria-pressed', on ? 'true' : 'false');
    var a = f.getAttribute('data-on-style'), b = f.getAttribute('data-off-style');
    if (a && b) f.setAttribute('style', on ? a : b);
    else f.classList.toggle('u-filtro-on', on);
  }
  function aplica(ativo) {
    var alvo = ativo ? ativo.getAttribute('data-filtro').split(/\s+/) : ['*'];
    filtros.forEach(function (f) { marca(f, f === ativo); });
    linhas.forEach(function (l) {
      var s = (l.getAttribute('data-status') || '').split(/\s+/);
      var ok = alvo.indexOf('*') >= 0 || alvo.some(function (x) { return s.indexOf(x) >= 0; });
      if (ok) l.removeAttribute('hidden'); else l.setAttribute('hidden', '');
    });
    // aviso de lista vazia, um por tabela
    var tabelas = [];
    linhas.forEach(function (l) { var t = l.closest('table'); if (t && tabelas.indexOf(t) < 0) tabelas.push(t); });
    tabelas.forEach(function (t) {
      var vis = t.querySelectorAll('[data-status]:not([hidden])').length;
      var caixa = t.parentNode, msg = caixa.nextElementSibling;
      if (!msg || !msg.classList.contains('u-vazio')) {
        msg = document.createElement('p'); msg.className = 'u-vazio'; msg.setAttribute('role', 'status');
        msg.textContent = 'Nenhum resultado para este filtro';
        caixa.parentNode.insertBefore(msg, caixa.nextSibling);
      }
      msg.hidden = vis > 0;
      t.querySelector('thead') && (t.querySelector('thead').hidden = vis === 0);
    });
  }
  function clica(f) {
    var ativo = f.getAttribute('aria-pressed') === 'true';
    if (ativo && !temPadrao) aplica(null);          // sem filtro "Todas": clicar de novo mostra tudo
    else if (ativo) return;
    else aplica(f);
  }
  filtros.forEach(function (f) {
    f.addEventListener('click', function (ev) { ev.preventDefault(); clica(f); });
    f.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); clica(f); } });
  });
  var inicial = filtros.filter(function (f) { return f.getAttribute('data-padrao') === 'sim'; })[0] || null;
  aplica(inicial);
})();
