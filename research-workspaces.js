(function(){
const GROUP_ICONS={Products:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="2" y="2" width="5" height="5" rx="1.2"/><rect x="9" y="2" width="5" height="5" rx="1.2"/><rect x="2" y="9" width="5" height="5" rx="1.2"/><rect x="9" y="9" width="5" height="5" rx="1.2"/></svg>',Financials:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 13.5V9M8 13.5V3M13 13.5V6.5"/></svg>',Token:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="6"/><path d="M5.6 6 8 11l2.4-5" stroke-linecap="round" stroke-linejoin="round"/></svg>',Research:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M8 4.2C6.6 3 4.6 2.6 2.5 2.8v9.6c2.1-.2 4.1.2 5.5 1.4 1.4-1.2 3.4-1.6 5.5-1.4V2.8C11.4 2.6 9.4 3 8 4.2Zm0 0v9.6"/></svg>'};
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
  // Organize around products, financial performance, and token ownership.
  const overview=definitions.find(d=>d.id==='overview');
  const daily={id:'daily-news',name:'Daily Earnings',title:'Daily earnings',question:'Inspect an ET close, its earnings breakdown, and the daily update.',sections:[['Daily Earnings','#daily-earnings-ledger,#dailyBrief',false]],aliases:['daily-news']};
  omni.name='Operating Results';omni.title='Operating results';omni.aliases=['efficiency','implied'];
  omni.sections=[['Revenue & conversion','.eff[data-tg="efficiency"]',false],['Accounting definitions & formulas','[data-tg="implied"]:not(.protocol-map)',false]];
  const product=definitions.find(d=>d.id==='comparison');product.name='Omni';product.title='Omni analytics';product.question='Trading activity, market share, liquidity, and competitive positioning for Omni.';
  product.sections.unshift(['Omni markets','#rw-omni-markets',false]);product.sections.push(['OLP','.olp-workspace',false]);product.aliases.push('olp');
  const marketSummary=document.createElement('section');marketSummary.id='rw-omni-markets';marketSummary.innerHTML='<div class="rw-kpis">'+[['Rolling 24H volume','marketLiveVol'],['Open interest','marketLiveOi'],['7D trading volume','marketVol7d'],['30D trading volume','marketVol30d']].map(c=>'<article><span>'+c[0]+'</span><strong data-rw-source="'+c[1]+'">—</strong><small>Official live stats / DeFiLlama daily history</small></article>').join('')+'</div><p class="rw-basis">Rolling 24-hour activity and live OI use the official API. 7D and 30D volume use daily UTC observations. Open interest is capital in positions, not deposited assets.</p>';main.append(marketSummary);
  const token=definitions.find(d=>d.id==='tokenomics');token.name='$VAR';token.sections=token.sections.filter(s=>!s[1].includes('points'));token.aliases=token.aliases.filter(a=>a!=='points');
  token.sections=[['Allocation & unlocks','#tkAlloc,#tkUnlock',false],['Buybacks & burns','#tkSinks,[data-tg="buybacks"]',false],['Fundraising History','#tkRaise,#tkWhy,#tkContext,#tkSources',false],['Price, claims & wallet lookup','#tkLive',false],['Holder distribution','[data-tg="whales"]',false]];
  const treasury={id:'historical',name:'Protocol Treasury',title:'Protocol treasury',question:'On-chain treasury balances, net inflows, and accumulation over time. These wallet observations are not a company balance sheet.',sections:[['Treasury balance & flows','.protocol-map',false],['Treasury accumulation','.historical-combo',false],['Historical earning trends','.hist-health',false]],aliases:['historical']};
  const rewards={id:'points',name:'Rewards and Points',title:'Rewards and points',question:'Explore points, allocation assumptions, and reward scenarios.',sections:[['Points & allocation scenarios','[data-tg="points"]',false]],aliases:['points']};
  const pro=definitions.find(d=>d.id==='variational-pro'),library=definitions.find(d=>d.id==='biweekly');
  omni.sections.push(['Per-trader metrics','.card[data-tg="efficiency"]:not(.eff)',false]);
  treasury.sections.push(['News & event history','#v2CryptoNews',false]);
  definitions.splice(0,definitions.length,overview,daily,product,pro,omni,treasury,token,rewards,library);
  const roots=new Map();
  const selected=new Map();
  function selectTopic(def,block,save){
   if(!block)return;
   selected.set(def.id,block.id);
   if(def.id==='overview')roots.get(def.id).querySelectorAll(':scope>.rw-kpis,:scope>.rw-basis,:scope>.rw-entry-links,:scope>.rw-overview-range').forEach(n=>n.hidden=block.id!=='rw-overview-0');
   roots.get(def.id).querySelectorAll(':scope>.rw-block,:scope>.rw-fold').forEach(function(panel){panel.hidden=panel!==block;panel.setAttribute('role','tabpanel');if(panel.tagName==='DETAILS')panel.open=panel===block;});
   roots.get(def.id).querySelector('.rw-heading h1').textContent=def.id==='overview'&&block.id==='rw-overview-0'?def.title:block.firstElementChild.textContent;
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
    const rangeBar=document.createElement('section');
    rangeBar.className='rw-overview-range';
    rangeBar.id='rwOverviewRange';
    rangeBar.innerHTML='<div class="rw-range-head"><div><h2>Performance over time</h2><p id="rwRangeDates">Daily observations</p></div><div role="group" aria-label="Overview time range">'+
     [[7,'7D'],[30,'30D'],[90,'90D'],[180,'180D'],[365,'1Y'],[0,'All time']].map(([days,label])=>'<button type="button" data-rw-days="'+days+'" aria-pressed="false">'+label+'</button>').join('')+
     '</div></div><div class="rw-range-metrics">'+[['Trading volume','rwRangeVolume'],['Net treasury inflow','rwRangeInflow'],['Open interest change','rwRangeOi']].map(([label,id])=>'<article><span>'+label+'</span><strong id="'+id+'">—</strong><small id="'+id+'Basis"></small></article>').join('')+'</div>';
    rangeBar.addEventListener('click',event=>{
     const button=event.target.closest('[data-rw-days]');
     if(!button)return;
     const days=Number(button.dataset.rwDays);
     document.querySelector('#marketControls [data-market-days="'+days+'"]')?.click();
     const url=new URL(location.href);
     url.searchParams.set('range',days?String(days):'all');
     history.replaceState(null,'',url);
    });
    const grid=document.createElement('div');grid.className='rw-kpis';
    cards.forEach(function(card){const box=document.createElement('article');box.innerHTML='<span>'+card[0]+'</span><strong data-rw-source="'+card[1]+'">—</strong><small>'+card[2]+'</small>';grid.append(box);});page.append(grid);
    const note=document.createElement('p');note.className='rw-basis';note.textContent='Volume is rolling 24H; OI is a current snapshot. Treasury net inflow is a wallet balance change and may include transfers. Source timestamps are shown with the underlying charts.';page.append(note);page.append(rangeBar);
    const operating=document.createElement('section');operating.className='rw-overview-operating';
    operating.innerHTML='<h2>Treasury &amp; operating results</h2><div id="rwOverviewOperating" class="rw-operating-grid"></div>';
    page.append(operating);
    const actions=document.createElement('div');actions.className='rw-entry-links';
    definitions.filter(target=>['comparison','efficiency','tokenomics','biweekly'].includes(target.id)).forEach(function(target){const button=document.createElement('button');button.type='button';button.innerHTML='<strong>'+target.name+'</strong><span>'+({efficiency:'Earnings & conversion',comparison:'Omni activity & market share',tokenomics:'Supply, unlocks & buybacks',biweekly:'Reports, assumptions & sources'}[target.id])+'</span>';button.addEventListener('click',()=>window.showTab(target.id));actions.append(button);});page.append(actions);
   }
   const outline=document.createElement('nav');outline.className='rw-outline';outline.setAttribute('aria-label',def.name+' sections');
   if(def.id!=='overview')page.append(outline);
   if(def.id==='comparison')def.sections.push(['Market monitoring','[data-tg="monitors"]',true]);
   def.sections.forEach(function(entry,index){
    const nodes=Array.from(main.querySelectorAll(entry[1])).filter(n=>!n.closest('.rw-page'));
    if(!nodes.length)return;
    const block=document.createElement(entry[2]?'details':'section');block.className=entry[2]?'rw-fold':'rw-block';block.id='rw-'+def.id+'-'+index;
    const heading=document.createElement(entry[2]?'summary':'h2');heading.textContent=entry[0];block.append(heading);
    nodes.forEach(function(node){
     // Retain the CSS ancestry expected by the original token charts and cards.
     const tokenHost=node.closest('.tokenomics-report');
     node.classList.add('rw-content');node.dataset.rwOriginal=node.dataset.tg;
     if(tokenHost&&tokenHost!==node){const context=document.createElement('div');context.className='tokenomics-report rw-original-context';context.dataset.tg='tokenomics';context.append(node);block.append(context);}else block.append(node);
    });page.append(block);
    const jump=document.createElement('button');jump.type='button';jump.textContent=entry[0];jump.addEventListener('click',function(){selectTopic(def,block,true);});outline.append(jump);
    if(entry[2])block.addEventListener('toggle',function(){if(block.open)window.dispatchEvent(new Event('resize'));});
   });
   if(def.id==='overview'){
    const future=document.createElement('section');
    future.className='rw-overview-token-trends';
    future.setAttribute('aria-labelledby','rwTokenTrendsTitle');
    future.innerHTML='<h2 id="rwTokenTrendsTitle">Token activity</h2><div class="rw-operating-grid">'+
     ['Buyback trend','Token burn trend','Token price & buyback correlation'].map(title=>'<article><h3>'+title+'</h3><div class="rw-token-trend-slot"></div></article>').join('')+'</div>';
    page.append(future);
   }
   roots.set(def.id,page);main.prepend(page);
  });
  let expanded=null;
  function expand(id){
   expanded=id;
   document.querySelectorAll('.rw-nav-item[aria-controls]').forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.rwPage===id)));
   document.querySelectorAll('.rw-subnav').forEach(n=>n.hidden=n.dataset.rwParent!==id);
  }
  document.querySelectorAll('.srv2-global-nav,.srv2-rail,.srv2-workspace-list').forEach(function(rail,railIndex){
   rail.classList.add('rw-sidebar');
   rail.querySelectorAll('.vm-category,.vm-nav-heading,.tge-switch,.tge-section,.tge-ghead,.srv2-nav-label').forEach(n=>n.remove());
   const anchor=rail.querySelector('[data-open-tab]');
   definitions.forEach(function(def){
    const category={comparison:'Products',efficiency:'Financials',tokenomics:'Token',biweekly:'Research'}[def.id];
    if(category){const label=document.createElement('div');label.className='rw-products-label';label.dataset.group=category.toLowerCase();const icon=document.createElement('span');icon.className='rw-group-icon';icon.setAttribute('aria-hidden','true');icon.innerHTML=GROUP_ICONS[category]||'';const text=document.createElement('span');text.textContent=category;label.append(icon,text);rail.insertBefore(label,anchor);}
    const group=document.createElement('div');group.className='rw-nav-group';
    if(def.id==='comparison'||def.id==='variational-pro')group.classList.add('rw-product-group');
    const button=document.createElement('button');button.type='button';button.className='rw-nav-item';button.dataset.rwPage=def.id;button.textContent=def.name;button.setAttribute('aria-expanded','false');
    const sub=document.createElement('div');sub.className='rw-subnav';sub.dataset.rwParent=def.id;sub.id='rw-subnav-'+railIndex+'-'+def.id;sub.hidden=true;button.setAttribute('aria-controls',sub.id);
    if(def.id==='overview'){
     button.removeAttribute('aria-expanded');
     button.removeAttribute('aria-controls');
     button.addEventListener('click',()=>window.showTab(def.id));
     group.append(button);rail.insertBefore(group,anchor);
     return;
    }
    roots.get(def.id).querySelectorAll(':scope>.rw-block,:scope>.rw-fold').forEach(function(block){
     const topic=document.createElement('button');topic.type='button';topic.className='rw-subtopic';topic.textContent=block.firstElementChild.textContent;topic.dataset.rwTarget=block.id;
     topic.setAttribute('role','tab');topic.setAttribute('aria-controls',block.id);
     topic.addEventListener('click',function(){window.showTab(def.id,{scroll:false});expand(def.id);selectTopic(def,block,true);});
     sub.append(topic);
    });
    button.addEventListener('click',function(){const collapse=expanded===def.id;window.showTab(def.id);expand(collapse?null:def.id);});group.prepend(button);group.append(sub);rail.insertBefore(group,anchor);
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
   let requested=new URL(location.href).searchParams.get('view');
   if(def.id==='tokenomics'&&['rw-tokenomics-6','rw-tokenomics-7'].includes(requested))requested='rw-tokenomics-2';
   const blocks=Array.from(page.querySelectorAll(':scope>.rw-block,:scope>.rw-fold'));
   const alias=name!==def.id?page.querySelector('[data-rw-original="'+name+'"]'):null;
   const target=alias?alias.closest('.rw-block,.rw-fold'):blocks.find(b=>b.id===(requested||selected.get(def.id)))||blocks[0];
   selectTopic(def,target,false);
   requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  }
  window.showTab=function(name,options){const result=prior.call(this,name,options);display(name);return result;};
  function update(){document.querySelectorAll('[data-rw-source]').forEach(function(node){const source=document.getElementById(node.dataset.rwSource);const value=source?source.textContent.trim():'—';if(node.textContent!==value)node.textContent=value;});}
  const observer=new MutationObserver(update);new Set(Array.from(document.querySelectorAll('[data-rw-source]')).map(n=>n.dataset.rwSource)).forEach(function(id){const node=document.getElementById(id);if(node)observer.observe(node,{childList:true,subtree:true,characterData:true});});
  update();display(location.hash.slice(1)||'overview');
  const requestedRange=new URL(location.href).searchParams.get('range');
  const initialDays=requestedRange==='all'?0:[7,30,90,180,365].includes(Number(requestedRange))?Number(requestedRange):90;
  document.querySelector('#marketControls [data-market-days="'+initialDays+'"]')?.click();

 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
