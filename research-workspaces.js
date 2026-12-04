(function(){
 'use strict';
 function boot(){
  const main=document.getElementById('main');
  const definitions=[
   {id:'overview',name:'Overview',title:'Variational at a glance',question:'Track trading activity, capital in positions, and cash accumulating in the treasury.',sections:[['Activity & treasury trend','#v2MarketChartHost',false]],aliases:['overview']},
   {id:'efficiency',name:'Operating Results',title:'Operating results',question:'How much does the protocol earn, how efficiently does it capture trading flow, and what reaches the treasury?',sections:[['Revenue & conversion','.eff[data-tg="efficiency"]',false],['Daily earnings ledger','#daily-earnings-ledger',true],['Liquidity provider results','.olp-workspace',true],['Historical treasury growth','.historical-combo,.hist-health',true],['Accounting definitions & formulas','[data-tg="implied"]',true]],aliases:['efficiency','daily-news','olp','historical','implied']},
   {id:'comparison',name:'Peer Comparison',title:'Competitive position',question:'Compare market scale, fee capture, capital efficiency, and valuation with the evidence behind each measure.',sections:[['Market position','[data-tg="comparison"]:not(.valuation-report)',false],['Revenue leaderboard','[data-tg="comparing-revenue"]',true],['Valuation model & assumptions','.valuation-report',true]],aliases:['comparison','comparing-revenue','monitors','variational-pro','derivatives']},
   {id:'tokenomics',name:'Token',title:'Token supply & value accrual',question:'Follow ownership, unlocks, treasury buybacks, and the connection between protocol performance and VAR.',sections:[['Supply, ownership & unlocks','.tokenomics-report',false],['Buybacks & burn activity','[data-tg="buybacks"]',true],['Points & allocation scenarios','[data-tg="points"]',true],['Wallet distribution','[data-tg="whales"]',true]],aliases:['tokenomics','points','buybacks','whales']},
   {id:'biweekly',name:'Research Library',title:'Research library',question:'Read disclosed operating reports, test valuation assumptions, and inspect launch scenarios and product milestones.',sections:[['Official operating reports','.reports-page',false],['Pre-launch valuation research','[data-tg="pretge"]',true],['HYPE & LIT listing analogues','[data-tg="paths"]',true],['Listing scenario workbook','[data-tg="plan"]',true],['Research notes','[data-tg="good-content"]',true],['Product roadmap','[data-tg="roadmap"]',true]],aliases:['biweekly','pretge','paths','plan','good-content','roadmap']}
  ];
  const omni=definitions.find(d=>d.id==='efficiency');omni.name='Omni';omni.title='Omni analytics';
  definitions.find(d=>d.id==='comparison').aliases=['comparison','comparing-revenue','monitors'];
  definitions.splice(2,0,{id:'variational-pro',name:'Pro',title:'Pro analytics',question:'Explore Variational Pro product coverage and derivatives market benchmarks.',sections:[['Pro overview','[data-tg="variational-pro"]',false],['Derivatives benchmarks','[data-tg="derivatives"]',true]],aliases:['variational-pro','derivatives']});
  const roots=new Map();
  const selected=new Map();
  function selectTopic(def,block,save){
   if(!block)return;
   selected.set(def.id,block.id);
   roots.get(def.id).querySelectorAll(':scope>.rw-block,:scope>.rw-fold').forEach(function(panel){panel.hidden=panel!==block;panel.setAttribute('role','tabpanel');if(panel.tagName==='DETAILS')panel.open=panel===block;});
   roots.get(def.id).querySelector('.rw-heading h1').textContent=def.id==='overview'?def.title:block.firstElementChild.textContent;
   document.querySelectorAll('.rw-subtopic').forEach(function(button){const active=button.dataset.rwTarget===block.id;button.classList.toggle('on',active);button.setAttribute('aria-selected',String(active));});
   if(save){const url=new URL(location.href);url.searchParams.set('view',block.id);history.replaceState(null,'',url);}
   requestAnimationFrame(function(){window.scrollTo({top:0,behavior:'instant'});window.dispatchEvent(new Event('resize'));});
  }
  const cards=[['24H trading volume','marketLiveVol','Official live stats'],['Open interest','marketLiveOi','Official live stats'],['Treasury balance','pmTreasuryTotal','On-chain USDC'],['30D treasury net inflow','marketEarn30','Wallet balance change']];
  definitions.forEach(function(def){
   const page=document.createElement('section');page.className='rw-page';page.dataset.workspace=def.id;page.hidden=true;
   const header=document.createElement('header');header.className='rw-heading';
   const eyebrow=document.createElement('span');eyebrow.textContent='VAR METRICS / ANALYTICS';header.append(eyebrow);
   const title=document.createElement('h1');title.textContent=def.title;header.append(title);
   const question=document.createElement('p');question.textContent=def.question;header.append(question);page.append(header);
   if(def.id==='overview'){
    const grid=document.createElement('div');grid.className='rw-kpis';
    cards.forEach(function(card){const box=document.createElement('article');box.innerHTML='<span>'+card[0]+'</span><strong data-rw-source="'+card[1]+'">—</strong><small>'+card[2]+'</small>';grid.append(box);});page.append(grid);
    const note=document.createElement('p');note.className='rw-basis';note.textContent='Volume is rolling 24H; OI is a current snapshot. Treasury net inflow is a wallet balance change and may include transfers. Source timestamps are shown with the underlying charts.';page.append(note);
    const actions=document.createElement('div');actions.className='rw-entry-links';
    definitions.slice(1).forEach(function(target){const button=document.createElement('button');button.type='button';button.innerHTML='<strong>'+target.name+'</strong><span>'+({efficiency:'Earnings, cash flow & OLP','variational-pro':'Pro coverage & derivatives benchmarks',comparison:'Market share, fees & valuation',tokenomics:'Supply, unlocks & buybacks',biweekly:'Reports, assumptions & sources'}[target.id])+'</span>';button.addEventListener('click',()=>window.showTab(target.id));actions.append(button);});page.append(actions);
   }
   const outline=document.createElement('nav');outline.className='rw-outline';outline.setAttribute('aria-label',def.name+' sections');page.append(outline);
   if(def.id==='comparison')def.sections.push(['Market monitoring','[data-tg="monitors"]',true]);
   def.sections.forEach(function(entry,index){
    const nodes=Array.from(main.querySelectorAll(entry[1])).filter(n=>!n.closest('.rw-page'));
    if(!nodes.length)return;
    const block=document.createElement(entry[2]?'details':'section');block.className=entry[2]?'rw-fold':'rw-block';block.id='rw-'+def.id+'-'+index;
    const heading=document.createElement(entry[2]?'summary':'h2');heading.textContent=entry[0];block.append(heading);
    nodes.forEach(function(node){node.classList.add('rw-content');node.dataset.rwOriginal=node.dataset.tg;block.append(node);});page.append(block);
    const jump=document.createElement('button');jump.type='button';jump.textContent=entry[0];jump.addEventListener('click',function(){selectTopic(def,block,true);});outline.append(jump);
    if(entry[2])block.addEventListener('toggle',function(){if(block.open)window.dispatchEvent(new Event('resize'));});
   });
   roots.set(def.id,page);main.prepend(page);
  });
  let expanded=null;
  function expand(id){
   expanded=id;
   document.querySelectorAll('.rw-nav-item').forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.rwPage===id)));
   document.querySelectorAll('.rw-subnav').forEach(n=>n.hidden=n.dataset.rwParent!==id);
  }
  document.querySelectorAll('.srv2-global-nav,.srv2-rail,.srv2-workspace-list').forEach(function(rail,railIndex){
   rail.classList.add('rw-sidebar');
   rail.querySelectorAll('.vm-category,.vm-nav-heading,.tge-switch,.tge-section,.tge-ghead,.srv2-nav-label').forEach(n=>n.remove());
   const anchor=rail.querySelector('[data-open-tab]');
   definitions.forEach(function(def){
    if(def.id==='efficiency'){const label=document.createElement('div');label.className='rw-products-label';label.textContent='Products';rail.insertBefore(label,anchor);}
    const group=document.createElement('div');group.className='rw-nav-group';
    if(def.id==='efficiency'||def.id==='variational-pro')group.classList.add('rw-product-group');
    const button=document.createElement('button');button.type='button';button.className='rw-nav-item';button.dataset.rwPage=def.id;button.textContent=def.name;button.setAttribute('aria-expanded','false');
    const sub=document.createElement('div');sub.className='rw-subnav';sub.dataset.rwParent=def.id;sub.id='rw-subnav-'+railIndex+'-'+def.id;sub.hidden=true;button.setAttribute('aria-controls',sub.id);
    roots.get(def.id).querySelectorAll(':scope>.rw-block,:scope>.rw-fold').forEach(function(block){
     const topic=document.createElement('button');topic.type='button';topic.className='rw-subtopic';topic.textContent=block.firstElementChild.textContent;topic.dataset.rwTarget=block.id;
     topic.setAttribute('role','tab');topic.setAttribute('aria-controls',block.id);
     topic.addEventListener('click',function(){window.showTab(def.id,{scroll:false});expand(def.id);selectTopic(def,block,true);});sub.append(topic);
    });
    button.addEventListener('click',function(){const collapse=expanded===def.id;window.showTab(def.id);expand(collapse?null:def.id);});group.append(button,sub);rail.insertBefore(group,anchor);
   });
  });
  document.body.classList.add('rw-mode');
  const primaryNav=document.querySelector('.srv2-global-nav');
  if(primaryNav&&typeof ResizeObserver!=='undefined')new ResizeObserver(function(){document.documentElement.style.setProperty('--rw-nav-height',primaryNav.getBoundingClientRect().height+'px');}).observe(primaryNav);
  const prior=window.showTab;
  function display(name){
   const def=definitions.find(d=>d.aliases.includes(name));
   if(!def){document.body.classList.remove('rw-active');roots.forEach(p=>p.hidden=true);return;}
   document.body.classList.add('rw-active');
   roots.forEach((page,id)=>{page.hidden=id!==def.id;});
   expand(def.id);
   document.querySelectorAll('.rw-nav-item').forEach(b=>{const active=b.dataset.rwPage===def.id;b.classList.toggle('on',active);b.setAttribute('aria-current',active?'page':'false');});
   const top=document.getElementById('v2SectionTitle');if(top)top.textContent=def.name;
   // Preserve the original data attributes and IDs used by renderers and source links.
   // Workspace visibility is owned here; child sections no longer act as independent pages.
   roots.get(def.id).querySelectorAll('.rw-content').forEach(n=>n.classList.remove('tg-hide'));
   const page=roots.get(def.id);
   const requested=new URL(location.href).searchParams.get('view');
   const blocks=Array.from(page.querySelectorAll(':scope>.rw-block,:scope>.rw-fold'));
   const alias=name!==def.id?page.querySelector('[data-rw-original="'+name+'"]'):null;
   const target=alias?alias.closest('.rw-block,.rw-fold'):blocks.find(b=>b.id===(requested||selected.get(def.id)))||blocks[0];
   selectTopic(def,target,false);
   requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  }
  window.showTab=function(name,options){const result=prior.call(this,name,options);display(name);return result;};
  function update(){document.querySelectorAll('[data-rw-source]').forEach(function(node){const source=document.getElementById(node.dataset.rwSource);const value=source?source.textContent.trim():'—';if(node.textContent!==value)node.textContent=value;});}
  const observer=new MutationObserver(update);cards.forEach(function(card){const node=document.getElementById(card[1]);if(node)observer.observe(node,{childList:true,subtree:true,characterData:true});});
  update();display(location.hash.slice(1)||'overview');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
