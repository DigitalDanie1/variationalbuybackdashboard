/* Navigation only: never move, hide, replace, or remove analytical content. */
(function(){
 'use strict';
 function boot(){
  const layout=[
   {direct:['overview','daily-news']},
   {heading:'Products',groups:[['Omni',['comparison','comparing-revenue','monitors','olp']],['Pro',['variational-pro','derivatives']]]},
   {heading:'Financials',direct:['efficiency','implied','historical']},
   {heading:'Token',direct:['tokenomics','points','buybacks','whales','whales-next']},
   {heading:'Research',groups:[['Research Library',['biweekly','pretge','paths','plan','good-content','roadmap']]]}
  ];
  const names={'daily-news':'Daily Earnings',efficiency:'Operating Results',implied:'Protocol Treasury / Money Mechanic',tokenomics:'$VAR',points:'Rewards and Points',comparison:'Market Share & Peer Comparison','comparing-revenue':'Revenue Comparison',historical:'Historical Data'};
  document.querySelectorAll('.srv2-global-nav,.srv2-rail,.srv2-workspace-list').forEach(function(rail){
   rail.classList.add('nav-preserved');
   rail.querySelectorAll('.vm-nav-heading,.srv2-nav-label,.tge-switch,.tge-ghead,.tge-section').forEach(n=>n.remove());
   const buttons=Array.from(rail.querySelectorAll('[data-open-tab]'));
   const marker=document.createComment('navigation-only');rail.insertBefore(marker,buttons[0]||null);
   const used=new Set();
   function take(id,parent){const button=buttons.find(b=>b.dataset.openTab===id);if(!button||used.has(button))return;used.add(button);button.hidden=false;button.removeAttribute('data-tge-group');if(names[id]){const text=button.querySelector('strong,b');if(text)text.textContent=names[id];button.setAttribute('aria-label',names[id]);}parent.append(button);}
   layout.forEach(function(part){
    const block=document.createElement('div');block.className='np-category';
    if(part.heading){const heading=document.createElement('div');heading.className='np-heading';heading.textContent=part.heading;block.append(heading);}
    (part.direct||[]).forEach(id=>take(id,block));
    (part.groups||[]).forEach(function(entry){
     const fold=document.createElement('details');fold.className='np-group';fold.dataset.npTabs=entry[1].join(' ');
     const summary=document.createElement('summary');summary.textContent=entry[0];fold.append(summary);
     const children=document.createElement('div');children.className='np-children';entry[1].forEach(id=>take(id,children));fold.append(children);if(children.children.length)block.append(fold);
    });rail.insertBefore(block,marker);
   });
   const extra=buttons.filter(b=>!used.has(b));if(extra.length){const block=document.createElement('div');block.className='np-category';extra.forEach(b=>{b.hidden=false;block.append(b);});rail.insertBefore(block,marker);}marker.remove();
  });
  function sync(){const id=document.querySelector('#tabs .on')?.dataset.tab||location.hash.slice(1);document.querySelectorAll('.np-group').forEach(n=>{if(n.dataset.npTabs.split(' ').includes(id))n.open=true;});}
  window.addEventListener('hashchange',sync);const tabs=document.getElementById('tabs');if(tabs)new MutationObserver(sync).observe(tabs,{subtree:true,attributes:true,attributeFilter:['class']});sync();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
