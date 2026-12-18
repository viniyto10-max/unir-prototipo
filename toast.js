/* UNIR · avisos rápidos (toast) e anexos de demonstração
   - [data-toast="texto"]: mostra o aviso no canto inferior por 3 s (role="status")
   - [data-anexo="nome · tamanho"]: mostra um anexo fictício com a opção Remover */
(function () {
  var css = '' +
    '[data-toast],[data-anexo],[data-filtro]{cursor:pointer}' +
    'a[role="button"]:not([style*="text-decoration"]){text-decoration:underline}' +
    '[data-toast]:focus-visible,[data-anexo]:focus-visible,[data-filtro]:focus-visible{outline:3px solid #1A97D4;outline-offset:2px}' +
    '.u-toasts{position:fixed;right:24px;bottom:24px;z-index:1000;display:flex;flex-direction:column;gap:8px;align-items:flex-end;pointer-events:none}' +
    '.u-toast{max-width:min(420px,calc(100vw - 32px));background:#0F3849;color:#FFFFFF;border-radius:10px;padding:12px 16px;font:600 14px/1.45 Montserrat,Arial,sans-serif;box-shadow:0 10px 30px rgba(15,56,73,.35);display:flex;gap:10px;align-items:flex-start;opacity:0;transform:translateY(8px);transition:opacity .2s,transform .2s}' +
    '.u-toast.on{opacity:1;transform:none}' +
    '.u-toast svg{flex:0 0 18px;margin-top:1px}' +
    ':root[data-theme="dark"] .u-toast{background:#E6EEF2;color:#0C171D;box-shadow:0 10px 30px rgba(0,0,0,.5)}' +
    '@media (max-width:700px){.u-toasts{left:16px;right:16px;bottom:16px;align-items:stretch}.u-toast{max-width:none}}' +
    '.u-anexo{display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:4px 6px 4px 12px;border-radius:18px;background:#E6F3FB;border:1px solid #A9D5EE;color:#0F3849;font:600 13px Montserrat,Arial,sans-serif}' +
    '.u-anexo button{border:0;background:transparent;color:#1A6E99;font:700 13px Montserrat,Arial,sans-serif;text-decoration:underline;cursor:pointer;min-height:28px;padding:0 6px}' +
    ':root[data-theme="dark"] .u-anexo{background:#12354A;border-color:#2C5F7A;color:#E6EEF2}' +
    ':root[data-theme="dark"] .u-anexo button{color:#7CC2E8}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var box = null;
  function area() {
    if (box) return box;
    box = document.createElement('div');
    box.className = 'u-toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
    document.body.appendChild(box);
    return box;
  }
  var OK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg>';
  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'u-toast'; t.innerHTML = OK; t.appendChild(document.createElement('span')).textContent = msg;
    area().appendChild(t);
    requestAnimationFrame(function () { t.classList.add('on'); });
    setTimeout(function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 250); }, 3000);
  }
  window.unirToast = toast;

  function anexar(el) {
    var prox = el.nextElementSibling;
    if (prox && prox.classList.contains('u-anexo')) { toast('O documento já está anexado.'); return; }
    var nome = el.getAttribute('data-anexo');
    var chip = document.createElement('span');
    chip.className = 'u-anexo';
    chip.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.5l-8.5 8.5a5.5 5.5 0 0 1-7.8-7.8l9-9a3.7 3.7 0 0 1 5.2 5.2l-9 9a1.8 1.8 0 0 1-2.6-2.6l8.3-8.3"></path></svg>';
    chip.appendChild(document.createElement('span')).textContent = nome;
    var rm = document.createElement('button'); rm.type = 'button'; rm.textContent = 'Remover';
    rm.setAttribute('aria-label', 'Remover ' + nome);
    rm.addEventListener('click', function () { chip.remove(); el.focus(); toast('Anexo removido.'); });
    chip.appendChild(rm);
    el.parentNode.insertBefore(chip, el.nextSibling);
    toast('Documento anexado (demonstração): ' + nome.split(' · ')[0]);
  }

  function agir(el, ev) {
    if (el.hasAttribute('data-anexo')) { ev.preventDefault(); anexar(el); return; }
    if (el.hasAttribute('data-toast')) { ev.preventDefault(); toast(el.getAttribute('data-toast')); }
  }
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-toast],[data-anexo]');
    if (el) agir(el, ev);
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    var el = ev.target.closest && ev.target.closest('[data-toast],[data-anexo]');
    if (el && el.getAttribute('role') === 'button') agir(el, ev);
  });
})();
