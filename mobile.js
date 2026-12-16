(function(){
  var root=document.documentElement;
  function set(open){
    if(open) root.classList.add('u-menu'); else root.classList.remove('u-menu');
    var b=document.querySelector('.u-burger'); if(b){ b.setAttribute('aria-expanded', String(open)); b.setAttribute('aria-label', open?'Fechar menu':'Abrir menu'); }
  }
  document.addEventListener('click',function(e){
    if(e.target.closest && e.target.closest('.u-burger')){ e.preventDefault(); set(!root.classList.contains('u-menu')); return; }
    if(e.target.classList && e.target.classList.contains('u-backdrop')) set(false);
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') set(false); });
  window.addEventListener('resize',function(){ if(window.innerWidth>1024) set(false); });
})();
