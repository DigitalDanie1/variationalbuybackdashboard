/* Period ledger: flows sum, balance snapshots use the latest observation,
   and aggregate margins are ratios of summed numerators and denominators. */
(() => {
  const host=document.getElementById('reportsLedger');
  if(!host||typeof BIWEEKLY_HISTORY==='undefined')return;
  const finite=Number.isFinite;
  const records=BIWEEKLY_HISTORY.map((r,i)=>{
    const prev=BIWEEKLY_HISTORY[i-1];
    const days=prev?(Date.parse(r.asOf)-Date.parse(prev.asOf))/86400000:0;
    const volume=prev&&days>=12&&days<=16&&finite(r.totalVolume)&&finite(prev.totalVolume)&&r.totalVolume>=prev.totalVolume?r.totalVolume-prev.totalVolume:null;
    return {...r,periodVolume:volume};
  }).filter(r=>finite(r.spreads2w)&&finite(r.netProfit2w));
  const rows=[
    {key:'periodVolume',label:'Trading volume',note:'Change in cumulative volume',group:'Activity'},
    {key:'spreads2w',label:'Gross spreads',note:'Before costs and rewards',strong:true,group:'Operating results'},
    {key:'mmCosts2w',label:'Market-making costs',note:'Gross spreads − net revenue',cost:true},
    {key:'netRevenue2w',label:'Net revenue',note:'After market-making costs',strong:true},
    {key:'rewards2w',label:'Rewards',note:'Includes referral rewards',cost:true},
    {key:'netProfit2w',label:'Net profit',note:'After costs and rewards',strong:true},
    {key:'treasury2w',label:'Treasury inflow',note:'Protocol allocation',group:'Profit allocation'},
    {key:'olpPnl2w',label:'OLP PnL',note:'Liquidity-provider profit'},
    {key:'takeRate',label:'Gross spreads / volume',note:'Basis points',ratio:['spreads2w','periodVolume',1e4],group:'Efficiency'},
    {key:'revenueMargin',label:'Net revenue margin',note:'Net revenue / gross spreads',ratio:['netRevenue2w','spreads2w',100]},
    {key:'profitMargin',label:'Net profit margin',note:'Net profit / gross spreads',ratio:['netProfit2w','spreads2w',100],strong:true},
    {key:'oi',label:'Dual-sided open interest',note:'Snapshot · end of period',snapshot:true,group:'End-of-period balances'},
    {key:'tvl',label:'TVL',note:'Excludes OLP hedging accounts',snapshot:true},
    {key:'treasuryHoldings',label:'Treasury holdings',note:'USDC · snapshot, not inflow',snapshot:true}
  ];
  const money=v=>{
    if(!finite(v))return '—';
    const abs=Math.abs(v),unit=abs>=1e9?'B':abs>=1e6?'M':abs>=1e3?'K':'';
    const divisor=unit==='B'?1e9:unit==='M'?1e6:unit==='K'?1e3:1;
    return (v<0?'−':'')+'$'+(abs/divisor).toFixed(unit==='K'?1:2)+unit;
  };
  const sum=(list,key)=>list.every(r=>finite(r[key]))?list.reduce((a,r)=>a+r[key],0):null;
  function value(row,list){
    if(row.ratio){const [a,b,m]=row.ratio,n=sum(list,a),d=sum(list,b);return finite(n)&&finite(d)&&d>0?n/d*m:null;}
    return row.snapshot?list[list.length-1]?.[row.key]:sum(list,row.key);
  }
  const format=(row,v)=>!finite(v)?'—':row.ratio?v.toFixed(1)+(row.key==='takeRate'?' bps':'%'):money(v);
  const date=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'2-digit',month:'short',timeZone:'UTC'});
  host.innerHTML=`<header class="rl-heading"><h3>Operating results</h3><div class="rl-ranges" role="group" aria-label="Number of reports"><button type="button" data-count="6" aria-pressed="true">6 periods</button><button type="button" data-count="12" aria-pressed="false">12 periods</button><button type="button" data-count="all" aria-pressed="false">All</button></div></header><div class="rl-context" id="reportsLedgerContext"></div><div class="rl-scroll" tabindex="0" role="region" aria-label="Operating metrics table, scroll horizontally for older reports"><table class="rl-table" id="reportsLedgerTable"></table></div><details class="rl-method"><summary>Notes on the figures</summary><p>USD. Dates are report publication dates in UTC. Trading volume is the change between consecutive cumulative disclosures and retains their rounding. Period totals sum the selected reports. Margins use aggregate numerators and denominators. OI, TVL and treasury holdings show the last report in the total column; these balances are not added. Missing values appear as —. Earlier disclosure formats remain in Report archive.</p></details>`;
  function render(count){
    const selected=count==='all'?records:records.slice(-Number(count));
    const reversed=selected.slice().reverse(),latest=selected[selected.length-1];
    const columns=reversed.map((r,i)=>`<th scope="col" class="${i===0?'rl-current':''}"><a href="${r.src}" target="_blank" rel="noopener">${date(r.asOf)}<small>${i===0?'Latest':''}</small></a></th>`).join('');
    const table=document.getElementById('reportsLedgerTable');
    table.innerHTML=`<caption class="rl-sr">Key operating metrics by biweekly report date</caption><thead><tr><th scope="col" class="rl-label">USD <small>Two-week periods</small></th>${columns}<th scope="col" class="rl-total">Period total<small>Selected range</small></th></tr></thead><tbody>${rows.map(row=>`<tr class="${row.group?'rl-section ':''}${row.strong?'rl-key ':''}${row.cost?'rl-cost':''}"><th scope="row" class="rl-label" title="${row.note}">${row.label}<small>${row.note}</small></th>${reversed.map((r,i)=>{const v=value(row,[r]);return `<td class="${i===0?'rl-current':''}" title="${row.label} · ${r.asOf}: ${finite(v)?(row.ratio?v.toFixed(4):new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(v)):'Not available'}">${format(row,v)}</td>`;}).join('')}<td class="rl-total">${format(row,value(row,selected))}${row.snapshot?'<small>Last reported</small>':''}</td></tr>`).join('')}</tbody>`;
    document.getElementById('reportsLedgerContext').textContent=`${date(selected[0]?.asOf)} – ${date(latest?.asOf)} ${latest?.asOf.slice(0,4)} · ${selected.length} reports`;
    host.querySelectorAll('[data-count]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.count===String(count))));
  }
  host.querySelector('.rl-ranges').addEventListener('click',e=>{const b=e.target.closest('[data-count]');if(b)render(b.dataset.count);});
  render('6');
})();
