(function(){
  'use strict';
  function boot(){
    var form=document.getElementById('varWalletLookup'),input=document.getElementById('varWalletInput'),hint=document.getElementById('varWalletHint');
    if(!form||!input||!hint)return;
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var address=input.value.trim();
      if(!/^0x[a-fA-F0-9]{40}$/.test(address)){hint.textContent='Enter a valid EVM wallet address.';return;}
      hint.innerHTML='Contract indexing is pending. <a href="https://arbiscan.io/address/'+address+'" target="_blank" rel="noopener">Verify this wallet on Arbiscan ↗</a>';
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
