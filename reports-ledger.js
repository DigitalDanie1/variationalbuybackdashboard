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
  const money=v=>!finite(v)?'—':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:2}).format(v);
  const sum=(list,key)=>list.every(r=>finite(r[key]))?list.reduce((a,r)=>a+r[key],0):null;
  function value(row,list){
    if(row.ratio){const [a,b,m]=row.ratio,n=sum(list,a),d=sum(list,b);return finite(n)&&finite(d)&&d>0?n/d*m:null;}
    return row.snapshot?list[list.length-1]?.[row.key]:sum(list,row.key);
  }
  const format=(row,v)=>!finite(v)?'—':row.ratio?v.toFixed(1)+(row.key==='takeRate'?' bps':'%'):money(v);
  const date=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'2-digit',month:'short',timeZone:'UTC'});
  host.innerHTML=`<header class="rl-heading"><div><h3>Operating ledger</h3><p>Every reporting period. The numbers that matter.</p></div><div class="rl-ranges" role="group" aria-label="Number of reports"><button type="button" data-count="6" aria-pressed="true">6 reports</button><button type="button" data-count="12" aria-pressed="false">12 reports</button><button type="button" data-count="all" aria-pressed="false">All P&amp;L</button></div></header><div class="rl-context" id="reportsLedgerContext"></div><div class="rl-scroll" tabindex="0" role="region" aria-label="Operating metrics table, scroll horizontally for older reports"><table class="rl-table" id="reportsLedgerTable"><caption class="rl-sr">Key operating metrics by biweekly report date</caption></table></div><p class="rl-foot">USD · Columns use publication dates (UTC). Volume = change between consecutive cumulative disclosures; published rounding carries through. Range margins use summed results, not averages. Balances use the final report. Missing values stay blank (—). Older formats are in Report archive.</p>`;
  function render(count){
    const selected=count==='all'?records:records.slice(-Number(count));
    const reversed=selected.slice().reverse(),latest=selected[selected.length-1];
    const columns=reversed.map((r,i)=>`<th scope="col" class="${i===0?'rl-current':''}"><a href="${r.src}" target="_blank" rel="noopener"><span>${i===0?'Latest':new Date(r.asOf+'T00:00:00Z').getUTCFullYear()}</span>${date(r.asOf)}</a></th>`).join('');
    const table=document.getElementById('reportsLedgerTable');
    table.innerHTML=`<caption class="rl-sr">Key operating metrics by biweekly report date</caption><thead><tr><th scope="col" class="rl-label">Metric <small>Two-week disclosures</small></th>${columns}<th scope="col" class="rl-total">Selected range<small>Flows: sum · balances: last</small></th></tr></thead><tbody>${rows.map(row=>`${row.group?`<tr class="rl-group"><th colspan="${selected.length+2}">${row.group}</th></tr>`:''}<tr class="${row.strong?'rl-key ':''}${row.cost?'rl-cost':''}"><th scope="row" class="rl-label" title="${row.note}">${row.label}<small>${row.note}</small></th>${reversed.map((r,i)=>{const v=value(row,[r]);return `<td class="${i===0?'rl-current':''}" title="${row.label} · ${r.asOf}: ${finite(v)?(row.ratio?v.toFixed(4):new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(v)):'Not available'}">${format(row,v)}</td>`;}).join('')}<td class="rl-total">${format(row,value(row,selected))}${row.snapshot?'<small>Latest balance</small>':''}</td></tr>`).join('')}</tbody>`;
    document.getElementById('reportsLedgerContext').textContent=`${selected.length} reports · ${selected[0]?.asOf||'—'} to ${latest?.asOf||'—'} · Latest highlighted · Scroll for older periods`;
    host.querySelectorAll('[data-count]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.count===String(count))));
  }
  host.querySelector('.rl-ranges').addEventListener('click',e=>{const b=e.target.closest('[data-count]');if(b)render(b.dataset.count);});
  render('6');
})();
