/* Report-over-report change: every figure from the latest report against the one before,
   as a signed % bar. Bar direction = up or down; colour = better or worse for the protocol
   (costs rising is worse). Derived entirely from BIWEEKLY_HISTORY. */
(() => {
  const host=document.getElementById('reportsDelta');
  if(!host||typeof BIWEEKLY_HISTORY==='undefined')return;
  const H=BIWEEKLY_HISTORY, fin=Number.isFinite;
  if(H.length<2){host.hidden=true;return;}
  const B=H[H.length-1], P=H[H.length-2], PP=H[H.length-3];
  const days=(a,b)=>(Date.parse(a.asOf)-Date.parse(b.asOf))/864e5;
  const periodVol=(r,p)=>p&&fin(r.totalVolume)&&fin(p.totalVolume)&&days(r,p)>=12&&days(r,p)<=16?r.totalVolume-p.totalVolume:null;
  const money=v=>{if(!fin(v))return '—';const a=Math.abs(v);
    return (v<0?'−':'')+'$'+(a>=1e9?(a/1e9).toFixed(2)+'B':a>=1e6?(a/1e6).toFixed(2)+'M':(a/1e3).toFixed(1)+'K');};
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const GROUPS=[
    ['Two-week results',[
      ['Trading volume',periodVol(B,P),periodVol(P,PP)],
      ['Gross spreads',B.spreads2w,P.spreads2w],
      ['Market-making costs',B.mmCosts2w,P.mmCosts2w,1],
      ['Net revenue',B.netRevenue2w,P.netRevenue2w],
      ['Rewards paid',B.rewards2w,P.rewards2w,1],
      ['Net profit',B.netProfit2w,P.netProfit2w],
      ['Treasury inflow',B.treasury2w,P.treasury2w],
      ['OLP PnL',B.olpPnl2w,P.olpPnl2w]]],
    ['End-of-period balances',[
      ['Dual-sided open interest',B.oi,P.oi],
      ['TVL',B.tvl,P.tvl],
      ['Treasury holdings',B.treasuryHoldings,P.treasuryHoldings]]],
    ['Lifetime totals',[
      ['Total volume traded',B.totalVolume,P.totalVolume],
      ['Lifetime OLP PnL',B.olpPnlLife,P.olpPnlLife],
      ['Rewards claimed',B.rewardsClaimed,P.rewardsClaimed],
      ['Referral rewards claimed',B.referralClaimed,P.referralClaimed]]]
  ];
  const pct=(n,w)=>fin(n)&&fin(w)&&w!==0?(n/w-1)*100:null;
  const sgn=p=>(p>=0?'+':'−')+Math.abs(p).toFixed(1)+'%';
  const all=GROUPS.flatMap(g=>g[1]).map(([l,n,w,cost])=>({l,n,w,cost,p:pct(n,w)})).filter(r=>fin(r.p));
  const cap=Math.max(25,Math.ceil(Math.max(...all.map(r=>Math.abs(r.p)))/5)*5);
  const cls=r=>Math.abs(r.p)<0.05?'flat':((r.p>0)!==!!r.cost?'good':'bad');
  const find=l=>all.find(r=>r.l===l);
  const hero=find('Trading volume')||find('Gross spreads');
  const cards=['Gross spreads','Treasury inflow','Net profit','Treasury holdings'].map(find).filter(Boolean);
  const margin=r=>fin(r.netRevenue2w)&&r.spreads2w?r.netRevenue2w/r.spreads2w*100:null;
  const mNow=margin(B), mWas=margin(P);
  const ships=(B.release&&P.release&&B.release!==P.release)?`${esc(P.release)} → ${esc(B.release)}`:'';
  const row=r=>{const w=Math.min(Math.abs(r.p),cap)/cap*50;
    return `<div class="rd-row" title="${esc(r.l)}: ${money(r.w)} → ${money(r.n)}">
      <span class="rd-name">${esc(r.l)}${r.cost?'<small>cost</small>':''}</span>
      <span class="rd-track"><i class="rd-bar ${cls(r)} ${r.p>=0?'pos':'neg'}" style="width:${w.toFixed(2)}%"></i></span>
      <span class="rd-was">${money(r.w)}</span><span class="rd-now">${money(r.n)}</span>
      <b class="rd-pct ${cls(r)}">${sgn(r.p)}</b></div>`;};
  host.hidden=false;
  host.innerHTML=`<div class="rd-head"><div><span class="rd-eyebrow">CHANGE VS PREVIOUS REPORT · ${esc(P.asOf)} → ${esc(B.asOf)}</span>
      <h3>What moved this period</h3></div>
      <div class="rd-meta">${ships?`<span>Release ${ships}</span>`:''}${fin(B.markets)&&fin(P.markets)?`<span>Markets ${P.markets} → ${B.markets}</span>`:''}</div></div>
    ${hero?`<div class="rd-hero"><div><span>${esc(hero.l)} · two weeks</span><strong class="${cls(hero)}">${sgn(hero.p)}</strong><em>${money(hero.w)} → ${money(hero.n)}</em></div>
      <div class="rd-cards">${cards.map(c=>`<div class="rd-card"><span>${esc(c.l)}</span><strong>${money(c.n)}</strong><b class="${cls(c)}">${sgn(c.p)}</b></div>`).join('')}</div></div>`:''}
    ${fin(mNow)&&fin(mWas)?`<p class="rd-read">Net revenue margin ${mNow<mWas?'fell':'rose'} to <b>${mNow.toFixed(1)}%</b> from ${mWas.toFixed(1)}% (${mNow>=mWas?'+':'−'}${Math.abs(mNow-mWas).toFixed(1)}pp).</p>`:''}
    <div class="rd-cols"><span></span><span class="rd-axis"><i>−${cap}%</i><i>0</i><i>+${cap}%</i></span><span>${esc(P.asOf.slice(5))}</span><span>${esc(B.asOf.slice(5))}</span><span>Change</span></div>
    ${GROUPS.map(([g,rs])=>{const r=rs.map(x=>find(x[0])).filter(Boolean);return r.length?`<div class="rd-group">${esc(g)}</div>${r.map(row).join('')}`:''}).join('')}
    <p class="rd-legend"><i class="good"></i>Better for the protocol <i class="bad"></i>Worse <span>Bar direction shows the sign; for costs, a rise counts as worse.</span></p>`;
})();
