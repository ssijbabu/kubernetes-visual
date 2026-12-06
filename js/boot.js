/* Kubernetes Visual — js/boot.js (ADR-003)
   Carrega só os textos do idioma em uso e, depois deles, a aplicação, nesta ordem.
   Scripts clássicos inseridos com async=false executam na ordem de inserção, também em file://.
   O site é só em inglês: carrega i18n/en.js. */
(function(){
  var l='en';                                                      // site só em inglês
  window.K8S_LANG=l;
  try{if(localStorage.getItem('k8s-side')==='0')document.body.classList.add('sidecol')}catch(e){}  // menu lateral recolhido
  function add(src,cb){var s=document.createElement('script');s.src=src;s.async=false;if(cb){s.onload=cb;s.onerror=cb}document.head.appendChild(s)}
  ['i18n/'+l+'.js','js/content.js','js/renderer.js','js/ui.js'].forEach(function(src){add(src)});
  /** Carrega scripts sob demanda, em ordem, e chama cb depois do último (ex.: o simulador). */
  var loaded={};
  window.K8S_load=function(list,cb){
    list=list.filter(function(s){return !loaded[s]});
    if(!list.length){cb();return}
    list.forEach(function(src,i){loaded[src]=1;add(src,i===list.length-1?cb:null)});
  };
})();
