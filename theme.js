(function(){
  var KEY='unir-tema', root=document.documentElement;
  try{ if(localStorage.getItem(KEY)==='escuro') root.setAttribute('data-theme','dark'); }catch(e){}
  function sync(){
    var dark=root.getAttribute('data-theme')==='dark';
    var bs=document.querySelectorAll('[data-tema]');
    for(var i=0;i<bs.length;i++){ bs[i].setAttribute('aria-pressed', String((bs[i].getAttribute('data-tema')==='escuro')===dark)); }
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest ? e.target.closest('[data-tema]') : null; if(!b) return;
    e.preventDefault();
    var dark=b.getAttribute('data-tema')==='escuro';
    if(dark) root.setAttribute('data-theme','dark'); else root.removeAttribute('data-theme');
    try{ localStorage.setItem(KEY, dark?'escuro':'claro'); }catch(err){}
    sync();
  });
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',sync); else sync();
})();
