/* UNIR · Lançar ocorrência: o resumo acompanha o que é preenchido */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var MSG = 'unir-oco-msg';

  // Telas de confirmação: mostra o que acabou de ser lançado
  if (!$('oco-data')) {
    try {
      var m = sessionStorage.getItem(MSG);
      var st = document.querySelector('[role="status"]');
      if (m && st) {
        var nodes = Array.prototype.slice.call(st.childNodes);
        nodes.forEach(function (n) { if (n.nodeType === 3) st.removeChild(n); });
        st.appendChild(document.createTextNode(m));
        sessionStorage.removeItem(MSG);
      }
    } catch (e) {}
    return;
  }

  var COLAB = {
    'Beatriz Barros Lima Alves': { ini: 'BA', cargo: 'Analista financeiro · Matrícula 000123', jor: 'Administrativo 5×2 · 44h', saldo: 135, dia: 528, fim: '17:48' },
    '[Colaborador 2]': { ini: 'C2', cargo: 'Assistente administrativo · Matrícula 000131', jor: 'Administrativo 5×2 · 44h + rodízio de sábado', saldo: -40, dia: 528, fim: '17:48' },
    '[Colaborador 3]': { ini: 'C3', cargo: 'Analista de RH · Matrícula 000142', jor: 'Administrativo 5×2 · 44h', saldo: 310, dia: 528, fim: '17:48' },
    '[Colaborador 5]': { ini: 'C5', cargo: 'Assistente de operações · Matrícula 000158', jor: 'Administrativo 5×2 · 44h + rodízio de domingo', saldo: 0, dia: 528, fim: '17:48' }
  };
  // tipo: abono, afast, desc (desconto), marc (marcação esquecida), extra, troca, comp (compensação)
  var OC = {
    'Atestado médico': { t: 'abono', doc: 'pend', trat: 'Abonar horas' },
    'Atestado de acompanhamento': { t: 'abono', doc: 'pend', trat: 'Abonar horas' },
    'Declaração de comparecimento': { t: 'abono', doc: 'pend', trat: 'Abonar horas', um: 1, h: ['09:00', '11:30'] },
    'Licença-maternidade / paternidade': { t: 'afast', doc: 'pend', trat: 'Licença remunerada (fora do banco)', dias: 120 },
    'Afastamento INSS': { t: 'afast', doc: 'pend', trat: 'Afastamento (fora do banco)', dias: 30 },
    'Falta justificada': { t: 'abono', doc: 'pend', trat: 'Abonar horas', um: 1 },
    'Falta injustificada': { t: 'desc', doc: 'na', um: 1 },
    'Atraso': { t: 'desc', doc: 'na', um: 1, h: ['08:00', '08:40'] },
    'Saída antecipada': { t: 'desc', doc: 'na', um: 1, h: ['16:30', '17:48'] },
    'Esquecimento de marcação': { t: 'marc', doc: 'opt', trat: 'Incluir marcação', um: 1, h: ['18:05', ''] },
    'Hora extra autorizada': { t: 'extra', doc: 'opt', trat: 'Creditar no banco', um: 1, h: ['17:48', '19:48'] },
    'Troca de turno': { t: 'troca', doc: 'opt', trat: 'Trocar a jornada do dia', um: 1 },
    'Compensação de horas': { t: 'comp', doc: 'na', trat: 'Debitar do banco (folga)', um: 1 },
    'Casamento (gala)': { t: 'abono', doc: 'pend', trat: 'Abonar horas', dias: 3, lei: 1 },
    'Falecimento (nojo)': { t: 'abono', doc: 'pend', trat: 'Abonar horas', dias: 2, lei: 1 },
    'Doação de sangue': { t: 'abono', doc: 'pend', trat: 'Abonar horas', dias: 1, lei: 1 },
    'Alistamento eleitoral': { t: 'abono', doc: 'pend', trat: 'Abonar horas', dias: 2, lei: 1 }
  };
  var FERIADOS = ['25/12/2026', '01/01/2027'];

  var col = $('o-col'), oc = $('o-oc'), d1 = $('o-d1'), d2 = $('o-d2'), h1 = $('o-h1'), h2 = $('o-h2');

  function pd(s) { var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((s || '').trim()); if (!m) return null; var d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getDate() === +m[1] ? d : null; }
  function fd(d) { return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }
  function ph(s) { var m = /^(\d{1,2}):(\d{2})$/.exec((s || '').trim()); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; }
  function fm(min, sinal) { var a = Math.abs(min), s = min < 0 ? '−' : (sinal && min > 0 ? '+' : ''); return s + ('0' + Math.floor(a / 60)).slice(-2) + ':' + ('0' + a % 60).slice(-2); }
  function addDias(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function uteis(a, b) { var n = 0; for (var x = new Date(a); x <= b; x.setDate(x.getDate() + 1)) { var w = x.getDay(); if (w > 0 && w < 6 && FERIADOS.indexOf(fd(x)) < 0) n++; } return n; }
  function disp(e, v) { var s = (e.getAttribute('style') || '').replace(/^\s*display:\s*[a-z-]+;?\s*/, ''); e.setAttribute('style', 'display: ' + v + (s ? '; ' + s : '')); }
  function show(sel, on, d) { Array.prototype.forEach.call(document.querySelectorAll(sel), function (e) { disp(e, on(e) ? (d || 'inline') : 'none'); }); }
  function txt(id, t) { var e = $(id); if (e) e.textContent = t; }
  function trat() { var r = document.querySelector('input[name="o-trat"]:checked'); return r ? r.value : 'banco'; }

  function aplicaPadroes() {
    var r = OC[oc.value]; if (!r) return;
    var a = pd(d1.value) || new Date(2026, 11, 17);
    if (r.dias) d2.value = r.dias > 1 ? fd(addDias(a, r.dias - 1)) : '';
    else if (r.um) d2.value = '';
    h1.value = r.h ? r.h[0] : ''; h2.value = r.h ? r.h[1] : '';
  }

  function atualiza() {
    var c = COLAB[col.value] || COLAB['Beatriz Barros Lima Alves'];
    var r = OC[oc.value] || OC['Atestado médico'];
    txt('c-ini', c.ini); txt('c-nome', col.value); txt('c-cargo', c.cargo); txt('c-jor', c.jor);
    var cs = $('c-saldo'); cs.textContent = fm(c.saldo, true); cs.setAttribute('style', 'color: ' + (c.saldo < 0 ? '#B42323' : '#17734A'));

    var a = pd(d1.value), b = d2.value.trim() ? pd(d2.value) : a, erro = '';
    if (!a) erro = 'Informe a data da ocorrência (dd/mm/aaaa).';
    else if (!b) erro = 'A data final precisa estar no formato dd/mm/aaaa.';
    else if (b < a) erro = 'A data final não pode ser antes da data da ocorrência.';
    var i = ph(h1.value), f = ph(h2.value), parcial = i !== null && f !== null && f > i;
    if (!erro && (r.t === 'extra' || (r.h && r.t === 'desc')) && !parcial) erro = 'Informe o horário inicial e o final.';
    if (!erro && r.t === 'marc' && i === null) erro = 'Informe o horário da marcação esquecida.';

    // tratamento (só para descontos)
    var box = $('o-trat-box'); if (box) disp(box, r.t === 'desc' ? 'flex' : 'none');
    Array.prototype.forEach.call(document.querySelectorAll('[data-opt]'), function (l) {
      var on = l.getAttribute('data-opt') === trat(), s = l.getAttribute('style');
      s = on ? s.replace('border: 1px solid #C9D6DE', 'border: 1px solid #1A97D4').replace('background: #FFFFFF', 'background: #E6F3FB')
             : s.replace('border: 1px solid #1A97D4', 'border: 1px solid #C9D6DE').replace('background: #E6F3FB', 'background: #FFFFFF');
      l.setAttribute('style', s);
    });

    txt('s-oc', oc.value);
    show('[data-doc]', function (e) { return e.getAttribute('data-doc') === r.doc; });
    var tr = r.t === 'desc' ? (trat() === 'folha' ? 'Descontar na folha' : 'Descontar do banco') : r.trat;
    txt('s-trat', tr);

    var val = '—', sub = '', tom = 'ok', frase = '';
    if (erro) {
      txt('s-per', '—'); txt('s-hor', '—'); txt('o-help', erro); sub = 'Complete os dados para calcular.'; tom = 'warn';
    } else {
      var n = Math.round((b - a) / 864e5) + 1, u = uteis(a, b);
      var per = n === 1 ? fd(a) : (a.getFullYear() === b.getFullYear() ? fd(a).slice(0, 5) : fd(a)) + ' a ' + fd(b);
      var hor = r.t === 'marc' ? 'Marcação às ' + h1.value.trim() : (parcial ? h1.value.trim() + ' às ' + h2.value.trim() : 'Dia inteiro');
      txt('s-per', per); txt('s-hor', hor);
      txt('o-help', (n === 1 ? '1 dia (' + fd(a) + ')' : 'Período de ' + n + ' dias (' + fd(a) + ' a ' + fd(b) + ')') +
        (n > 1 ? ' · ' + u + (u === 1 ? ' dia útil' : ' dias úteis') : '') +
        (r.t === 'marc' ? ' · inclui a marcação às ' + h1.value.trim() : (parcial ? ' · das ' + h1.value.trim() + ' às ' + h2.value.trim() : ' · dia inteiro')) +
        (r.lei ? ' · art. 473 da CLT' : ''));
      var porDia = parcial ? Math.min(f - i, c.dia) : c.dia, min = u * porDia, novo;
      if (u === 0 && ['abono', 'desc', 'comp'].indexOf(r.t) >= 0) { val = '00:00'; sub = 'O período não tem dias de trabalho — o saldo não muda'; frase = 'O período não tem dias de trabalho; o saldo não mudou.'; }
      else if (r.t === 'abono') { val = '00:00'; sub = fm(min) + ' abonadas — o saldo não muda'; frase = 'As ' + fm(min) + ' foram abonadas e o saldo do banco não mudou.'; }
      else if (r.t === 'afast') { val = '00:00'; sub = u + (u === 1 ? ' dia útil fica' : ' dias úteis ficam') + ' fora do banco de horas'; frase = 'O período fica fora do banco de horas.'; }
      else if (r.t === 'troca') { val = '00:00'; sub = 'A jornada do dia é trocada — o saldo não muda'; frase = 'A jornada do dia foi trocada e o saldo não mudou.'; }
      else if (r.t === 'desc' && trat() === 'folha') { val = '00:00'; tom = 'warn'; sub = fm(min) + ' descontadas na folha de pagamento — o saldo não muda'; frase = 'As ' + fm(min) + ' vão como desconto na folha de pagamento; o banco não mudou.'; }
      else if (r.t === 'desc' || r.t === 'comp') { novo = c.saldo - min; val = fm(-min); tom = 'warn'; sub = 'Saldo passa de ' + fm(c.saldo, true) + ' para ' + fm(novo, true); frase = fm(min) + ' descontadas do banco de horas (saldo ' + fm(novo, true) + ').'; }
      else if (r.t === 'extra') { min = f - i; novo = c.saldo + min; val = fm(min, true); sub = 'Saldo passa de ' + fm(c.saldo, true) + ' para ' + fm(novo, true); frase = fm(min) + ' creditadas no banco de horas (saldo ' + fm(novo, true) + ').'; }
      else if (r.t === 'marc') { var ex = Math.max(0, i - ph(c.fim)); novo = c.saldo + ex; val = fm(ex, true); sub = ex ? 'Marcação incluída — saldo passa para ' + fm(novo, true) : 'Marcação incluída — o saldo não muda'; frase = 'Marcação das ' + h1.value.trim() + ' incluída' + (ex ? ' (saldo ' + fm(novo, true) + ').' : '; o saldo não mudou.'); }
      frase = 'Ocorrência lançada: ' + oc.value.charAt(0).toLowerCase() + oc.value.slice(1) + ' de ' + col.value + ' em ' + per + (hor === 'Dia inteiro' ? ', dia inteiro' : ', ' + hor.charAt(0).toLowerCase() + hor.slice(1)) + '. ' + frase;
    }
    show('[data-imp]', function (e) { return e.getAttribute('data-imp') === tom; }, 'flex');
    Array.prototype.forEach.call(document.querySelectorAll('[data-imp="' + tom + '"]'), function (e) {
      e.querySelector('[data-imp-val]').textContent = val; e.querySelector('[data-imp-sub]').textContent = sub;
    });
    Array.prototype.forEach.call(document.querySelectorAll('a[href*="Lancad"]'), function (l) {
      l.setAttribute('href', r.t === 'desc' ? '/Web-PontoOcorrenciaLancadaFalta.html' : '/Web-PontoAjustesLancado.html');
      l.onclick = function (ev) { if (erro) { ev.preventDefault(); d1.focus(); return; } try { sessionStorage.setItem(MSG, frase); } catch (e) {} };
    });
  }

  oc.addEventListener('change', function () { aplicaPadroes(); atualiza(); });
  [col, d1, d2, h1, h2].forEach(function (e) { e.addEventListener('input', atualiza); e.addEventListener('change', atualiza); });
  Array.prototype.forEach.call(document.querySelectorAll('input[name="o-trat"]'), function (e) { e.addEventListener('change', atualiza); });
  atualiza();
})();
