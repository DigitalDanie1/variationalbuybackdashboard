/* Overview is a reading layer over the existing data store. No new requests,
   accounting definitions, or copies of the calendar/chart are introduced. */
(function () {
  'use strict';
  function mountSearch() {
    const nav = document.querySelector('.srv2-global-nav');
    if (!nav || typeof HTMLDialogElement === 'undefined') return;
    const mac = /Mac|iPhone|iPad/.test(navigator.platform);
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'dashboard-search-trigger';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-keyshortcuts', 'Meta+K Control+K');
    trigger.innerHTML = '<span>Search</span><kbd></kbd>';
    trigger.querySelector('kbd').textContent = mac ? '⌘K' : 'Ctrl K';
    nav.querySelector('.srv2-logo')?.after(trigger);
    const dialog = document.createElement('dialog');
    dialog.className = 'dashboard-search';
    dialog.setAttribute('aria-label', 'Search dashboard');
    dialog.innerHTML = '<div class="dashboard-search-field"><span class="dashboard-search-icon" aria-hidden="true"></span><input type="search" aria-label="Search dashboard" placeholder="Search dashboard" autocomplete="off"><button type="button" aria-label="Close search">Esc</button></div><div class="dashboard-search-results"></div><footer class="dashboard-search-hints"><span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span><span><kbd>↵</kbd> Open</span></footer>';
    document.body.append(dialog);
    const input = dialog.querySelector('input');
    const results = dialog.querySelector('.dashboard-search-results');
    let active = 0;
    let returnFocus;
    function select(index) {
      const rows = [...results.querySelectorAll('button')];
      if (!rows.length) return;
      active = (index + rows.length) % rows.length;
      rows.forEach((row, i) => row.classList.toggle('is-current', i === active));
      rows[active].scrollIntoView({block:'nearest'});
    }
    function render() {
      results.replaceChildren();
      const query = input.value.trim().toLocaleLowerCase();
      for (const tab of nav.querySelectorAll('[data-open-tab]:not(.alpha-locked)')) {
        const title = tab.querySelector('strong')?.textContent.trim();
        const route = tab.dataset.openTab;
        if (!title || !document.getElementById('tab-' + route)) continue;
        const group = tab.dataset.tgeGroup;
        const phase = group ? (group === 'pre' ? 'Pre-TGE' : 'Post-TGE') : '';
        if (!query.split(/\s+/).every(term => `${title} ${route} ${phase}`.toLocaleLowerCase().includes(term))) continue;
        const row = document.createElement('button');
        row.type = 'button';
        row.textContent = title;
        const context = document.createElement('small');
        context.textContent = phase;
        row.append(context);
        row.addEventListener('click', () => {
          dialog.close();
          if (location.hash !== '#' + route) location.hash = route;
        });
        results.append(row);
      }
      active = 0;
      if (results.firstElementChild) results.firstElementChild.classList.add('is-current');
      else results.textContent = 'No matching tabs';
    }
    function open() {
      if (dialog.open || !document.body.classList.contains('v2-dashboard')) return;
      returnFocus = document.activeElement;
      input.value = '';
      render();
      dialog.showModal();
      input.focus();
    }
    trigger.addEventListener('click', open);
    dialog.querySelector('.dashboard-search-field button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => returnFocus?.focus({preventScroll:true}));
    input.addEventListener('input', render);
    input.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        select(active + (event.key === 'ArrowDown' ? 1 : -1));
      } else if (event.key === 'Enter') {
        event.preventDefault();
        results.querySelectorAll('button')[active]?.click();
      }
    });
    document.addEventListener('keydown', event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && document.body.classList.contains('v2-dashboard')) {
        event.preventDefault();
        open();
      }
    });
  }
  function boot() {
    mountSearch();
    const canvas = document.querySelector('.srv2-canvas');
    if (!canvas) return;
    const text = (id, value) => {
      const node = document.getElementById(id);
      if (node && node.textContent !== String(value)) node.textContent = value;
    };
    const copy = {
      en: ['Protocol overview', 'The activity. The treasury. The money behind it.', 'Independent analytics for Variational', 'Explore fundamentals', 'Treasury balance', 'Net treasury inflow', '24H trading volume', 'Open interest', 'Market activity', 'Follow activity and treasury inflows over time.', 'Where the spreads go', 'Latest completed ET day', 'Gross spreads', 'Treasury', 'Hedging / MM', 'OLP before rewards', 'Estimated', 'Measured', 'Methodology', 'Daily earnings ledger', 'Inspect daily totals, historical dates and the live day.', 'Protocol', 'Research', 'Token', 'On-chain USDC', 'Latest completed ET day', 'Official live API', 'Saved observation', 'Live wallet', 'Saved ET close', 'vs previous ET day', '30D net change', 'Waiting for a completed ET day', 'View source', 'Before costs', 'Wallet balance change', 'Estimated costs', 'Before rewards · not net profit', 'Daily volume · UTC', 'Daily OI · gross basis', 'Treasury closes · ET', 'Daily net inflow · ET', 'Complete 30D history unavailable', 'History unavailable', 'Wallet changes may include non-revenue transfers. Spreads use the report-observed treasury share; hedging uses the trailing 25-week weighted cost rate. The OLP remainder is before rewards.', 'Overview'],
      ko: ['프로토콜 현황', '거래 활동부터 재무금고, 자금 흐름까지.', 'Variational 독립 분석 대시보드', '펀더멘털 살펴보기', '재무금고 잔액', '재무금고 순유입', '24시간 거래량', '미결제약정', '시장 활동', '거래 활동과 재무금고 유입의 추세를 살펴보세요.', '스프레드의 흐름', '최근 마감된 ET 일자', '총 스프레드', '재무금고', '헤징 / 마켓메이킹', '보상 전 OLP 잔여분', '추정', '측정', '계산 근거', '일별 수익 원장', '일별 합계, 과거 날짜와 진행 중인 오늘을 확인하세요.', '프로토콜', '리서치', '토큰', '온체인 USDC', '최근 마감된 ET 일자', '공식 실시간 API', '저장된 관측값', '실시간 지갑', '저장된 ET 마감', '직전 ET 일자 대비', '30일 순변화', '마감된 ET 일자를 기다리는 중', '원본 확인', '비용 차감 전', '지갑 잔액 변화', '추정 비용', '보상 차감 전 · 순이익 아님', '일별 거래량 · UTC', '일별 OI · 양방향 기준', '재무금고 마감 잔액 · ET', '일별 순유입 · ET', '완전한 30일 기록 없음', '기록 없음', '지갑 변화에는 수익 외의 이체가 포함될 수 있습니다. 스프레드는 보고서의 재무금고 배분율, 헤징은 최근 25주 가중 비용률로 추정합니다. OLP 잔여분은 보상 차감 전입니다.', '개요'],
      zh: ['协议概览', '交易活动、国库与资金流向。', 'Variational 独立分析', '查看基本面', '国库余额', '国库净流入', '24小时交易量', '未平仓量', '市场活动', '查看交易活动与国库流入的趋势。', '价差流向', '最近完成的 ET 日期', '总价差', '国库', '对冲 / 做市', '奖励前 OLP 余额', '估算', '实测', '计算方法', '每日收益记录', '查看每日总额、历史日期与进行中的今日。', '协议', '研究', '代币', '链上 USDC', '最近完成的 ET 日期', '官方实时 API', '已保存的观测值', '实时钱包', '已保存的 ET 收盘', '较前一 ET 日期', '30天净变化', '等待完整 ET 日期', '查看来源', '成本前', '钱包余额变化', '估算成本', '奖励前 · 非净利润', '每日交易量 · UTC', '每日 OI · 双边口径', '国库收盘 · ET', '每日净流入 · ET', '缺少完整30天历史', '暂无历史', '钱包变化可能包含非收入转账。价差根据报告中的国库分配比例估算；对冲采用过去25周的加权成本率。OLP余额未扣除奖励。', '概览']
    };
    let language = () => document.documentElement.lang?.startsWith('ko') ? 'ko' : document.documentElement.lang?.startsWith('zh') ? 'zh' : 'en';
    const t = i => copy[language()][i];
    const label = i => `<span data-i18n-owned data-ov-copy="${i}">${t(i)}</span>`;
    const analysisCopy = {
      en: ['Earnings ledger', 'Share of estimated gross spreads', 'As of', 'No comparable prior close', 'Compare exchanges', 'See how Variational compares on trading volume, open interest and treasury inflows.'],
      ko: ['수익 원장', '추정 총 스프레드 대비 비중', '기준 시각', '비교 가능한 직전 마감 없음', '거래소 비교', 'Variational의 거래량, 미결제약정, 트레저리 유입을 다른 거래소와 나란히 확인하세요.'],
      zh: ['收益记录', '占估算总价差比例', '截至', '无可比的前一日收盘', '交易所对比', '对比 Variational 与其他交易所的交易量、未平仓量和国库流入。']
    };
    const windowLabels = {
      en: ['24H', '30D', 'All time', 'Net change', 'Change since first observation', '1D close change'],
      ko: ['24시간', '30일', '전체', '순변화', '첫 관측 이후 변화', '1일 마감 변화'],
      zh: ['24小时', '30天', '全部', '净变化', '较首次观测变化', '单日收盘变化']
    };
    const cards = [
      {key:'balance', title:4, badge:17, chart:40, source:'https://arbiscan.io/address/0x5e91b40467fb8902c46a7b6cb90482363188d645#tokentxns'},
      {key:'inflow', title:5, badge:17, chart:41, source:'#historical'},
      {key:'volume', title:6, badge:26, chart:38, source:'https://omni-client-api.prod.ap-northeast-1.variational.io/metadata/stats'},
      {key:'oi', title:7, badge:26, chart:39, source:'https://omni-client-api.prod.ap-northeast-1.variational.io/metadata/stats'}
    ];
    const hero = document.createElement('section');
    hero.className = 'ov-summary';
    hero.setAttribute('data-i18n-owned','');
    hero.innerHTML = `<div class="ov-intro"><div><h2>${label(0)}</h2></div><button type="button" class="ov-link" data-open-tab="efficiency">${label(3)} <span aria-hidden="true">↗</span></button></div>
      <div class="ov-kpis">${cards.map(c => `<article class="ov-kpi ov-${c.key}"><div class="ov-kpi-head"><h3>${label(c.title)}</h3><a href="${c.source}" aria-label="${t(33)}: ${t(c.title)}" ${c.source.startsWith('https')?'target="_blank" rel="noopener"':''}>↗</a></div><strong class="ov-value" id="ov-${c.key}">—</strong><div class="ov-comparison" id="ov-${c.key}-delta">—</div><svg class="ov-spark" id="ov-${c.key}-spark" viewBox="0 0 240 38" preserveAspectRatio="none" aria-hidden="true"></svg><div class="ov-kpi-foot"><span id="ov-${c.key}-basis">${t(c.badge)}</span><span class="ov-source-dot" aria-hidden="true"></span></div><span class="ov-history-label" id="ov-${c.key}-history">${t(c.chart)}</span><dl class="ov-windows">${[0,1,2].map(i=>`<div><dt id="ov-${c.key}-window-label-${i}"></dt><dd id="ov-${c.key}-window-${i}">—</dd></div>`).join('')}</dl></article>`).join('')}</div>`;
    const periods = document.createElement('div');
    periods.className = 'ov-periods';
    periods.setAttribute('role','group');
    periods.innerHTML = [0,1,2].map(i=>`<button type="button" data-period="${i}" aria-pressed="${i===0}"></button>`).join('');
    hero.querySelector('.ov-intro').append(periods);
    const periodButtons=[...periods.querySelectorAll('button')];
    function selectPeriod(index){
      periodButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
      hero.querySelectorAll('.ov-windows').forEach(window=>{
        [...window.children].forEach((row,i)=>{row.hidden=i!==index;});
      });
    }
    periods.addEventListener('click',event=>{
      const button=event.target.closest('[data-period]');
      if(button)selectPeriod(Number(button.dataset.period));
    });
    selectPeriod(0);
    const peerLink = document.createElement('a');
    peerLink.className = 'ov-peer-link';
    peerLink.href = '#comparison';
    peerLink.innerHTML = '<div><strong></strong><p></p></div><span aria-hidden="true">→</span>';
    hero.append(peerLink);
    const flow = document.createElement('section');
    flow.className = 'ov-flow';
    flow.setAttribute('data-i18n-owned','');
    flow.innerHTML = `<div class="ov-section-head"><div><h2>${label(10)}</h2><p id="ov-flow-date">${t(11)}</p></div><details class="ov-method"><summary>${label(18)}</summary><p>${label(44)} <a href="#biweekly">${label(33)} ↗</a></p></details></div><div class="ov-flow-grid">${[['spreads',12,16,34],['treasury',13,17,35],['hedging',14,16,36],['olp',15,16,37]].map(([key,i,b,n],j)=>`<article class="ov-flow-item ov-flow-${key}"><div class="ov-flow-label">${label(i)} <span class="ov-badge">${label(b)}</span></div><strong id="ov-flow-${key}">—</strong><small>${label(n)} <span id="ov-share-${key}" class="ov-share"></span></small>${j===0?'<span class="ov-flow-equals" aria-hidden="true">=</span>':j<3?'<span class="ov-flow-equals" aria-hidden="true">+</span>':''}</article>`).join('')}</div>`;
    const allocation = document.createElement('div');
    allocation.className = 'ov-allocation';
    allocation.innerHTML = '<div class="ov-allocation-bar" aria-hidden="true"><i></i><i></i><i></i></div><p></p>';
    allocation.hidden = true;
    flow.append(allocation);
    const chart = document.getElementById('v2MarketChartHost');
    if (chart) {
      const head = document.createElement('div');
      head.className = 'ov-section-head ov-chart-heading';
      head.innerHTML = `<div><h2>${label(8)}</h2></div>`;
      chart.prepend(head);
      const placeModebar=()=>{
        const modebar=chart.querySelector('.lc-modebar');
        if(modebar&&modebar.parentElement!==head)head.append(modebar);
      };
      placeModebar();
      // The compare module may mount after its asynchronous data load.
      new MutationObserver(placeModebar).observe(chart,{childList:true});
      chart.querySelector('[data-market-days="90"]')?.click();
    }
    canvas.prepend(hero);
    if (chart) chart.after(flow); else canvas.append(flow);
    const calendar = document.getElementById('daily-earnings-ledger');
    if (calendar) {
      const heading = document.createElement('div');
      heading.className = 'ov-section-head ov-ledger-heading';
      heading.setAttribute('data-i18n-owned','');
      heading.innerHTML = `<div><h2>${label(19)}</h2><p>${label(20)}</p></div>`;
      calendar.prepend(heading);
      const ledger = document.createElement('button');
      ledger.type = 'button';
      ledger.className = 'ov-link ov-ledger-link';
      ledger.addEventListener('click', () => {
        document.querySelector('.srv2-global-nav [data-open-tab="daily-news"]')?.click();
        calendar.querySelector('#calSeg button.on')?.focus({preventScroll:true});
      });
      flow.querySelector('.ov-section-head').append(ledger);
      ledger.dataset.ovLedger = '';

    }
    document.querySelectorAll('.srv2-rail .srv2-logo, .srv2-global-nav .srv2-logo').forEach(logo => {
      const wordmark = document.createElement('span');
      wordmark.className = 'ov-wordmark';
      wordmark.innerHTML = '<b><span>Δ</span><i>var</i> metrics</b><small>VARIATIONAL ANALYTICS</small>';
      logo.append(wordmark);
    });
    hero.querySelector('[data-open-tab]').addEventListener('click', () => {
      document.querySelector('#tab-efficiency')?.click();
      history.replaceState(null,'','#efficiency');
      window.dispatchEvent(new Event('hashchange'));
      window.scrollTo(0,0);
    });
    const compact = n => Number.isFinite(n) ? new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:2}).format(n) : '—';
    const exact = n => Number.isFinite(n) ? new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n) : '—';
    const dateLabel = d => d ? new Date(`${d}T12:00:00Z`).toLocaleDateString(language()==='en'?'en-US':language()==='ko'?'ko-KR':'zh-CN',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}) : '—';
    const change = (a,b) => Number.isFinite(a)&&Number.isFinite(b)&&b!==0 ? (a-b)/Math.abs(b)*100 : null;
    function spark(id,rows) {
      const el=document.getElementById(id);
      if(!el)return;
      const data=rows.filter(r=>Number.isFinite(r.v)).slice(-30);
      if(data.length<2){el.replaceChildren();return;}
      const min=Math.min(...data.map(r=>r.v)), max=Math.max(...data.map(r=>r.v)), span=max-min||1;
      const first=Date.parse(data[0].d), last=Date.parse(data.at(-1).d);
      const path=data.map((r,i)=>`${i&&Date.parse(r.d)-Date.parse(data[i-1].d)<=86400000?'L':'M'}${((Date.parse(r.d)-first)/(last-first||1)*240).toFixed(1)},${(33-(r.v-min)/span*28).toFixed(1)}`).join(' ');
      if(el.dataset.path!==path){el.innerHTML=`<path d="${path}" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;el.dataset.path=path;}
    }
    function metric(key,value,delta,basis,rows,history) {
      text(`ov-${key}`,compact(value));
      const valueNode=document.getElementById(`ov-${key}`);
      valueNode.title=exact(value);
      text(`ov-${key}-delta`,delta.text);
      document.getElementById(`ov-${key}-delta`).dataset.direction=delta.direction||'neutral';
      text(`ov-${key}-basis`,basis);
      spark(`ov-${key}-spark`,rows);
      const valid=rows.filter(r=>Number.isFinite(r.v)).slice(-30);
      text(`ov-${key}-history`,valid.length>1?t(history):t(43));
      document.getElementById(`ov-${key}-history`).title=valid.length>1?`${dateLabel(valid[0].d)} – ${dateLabel(valid.at(-1).d)}`:'';
      document.getElementById(`ov-${key}-basis`).parentElement.dataset.live=String(basis===t(26)||basis===t(28));
    }
    function render() {
      document.querySelectorAll('[data-ov-copy]').forEach(el=>{
        const value=t(Number(el.dataset.ovCopy));if(el.textContent!==value)el.textContent=value;
      });
      const title=document.querySelector('.srv2-top h1');if(title){title.setAttribute('data-i18n-owned','');if(title.textContent!==t(45))title.textContent=t(45);}
      cards.forEach(c=>{hero.querySelector(`.ov-${c.key} a`).setAttribute('aria-label',`${t(33)}: ${t(c.title)}`);});
      if(typeof SERIES==='undefined'||!SERIES.length)return;
      const wording=analysisCopy[language()];
      const peerTitle=peerLink.querySelector('strong');
      const peerDescription=peerLink.querySelector('p');
      if(peerTitle.textContent!==wording[4])peerTitle.textContent=wording[4];
      if(peerDescription.textContent!==wording[5])peerDescription.textContent=wording[5];
      const ledger=flow.querySelector('[data-ov-ledger]');
      if(ledger && ledger.textContent!==wording[0])ledger.textContent=wording[0];
      const caption=allocation.querySelector('p');
      if(caption.textContent!==wording[1])caption.textContent=wording[1];
      const today=resetDateKey();
      const closes=SERIES.filter(r=>r.d<today&&Number.isFinite(r.v));
      const days=closes.slice(1).flatMap((r,i)=>addDays(closes[i].d,1)===r.d?[{d:r.d,v:r.v-closes[i].v}]:[]);
      const latest=days.at(-1),previous=days.at(-2);
      const liveTreasury=Number.isFinite(LIVE_TOTAL);
      const balance=currentTreasuryBalance();
      const asOf=currentTreasuryDate();
      const lastClose=closes.at(-1);
      const start=lastClose && closes.find(r=>r.d===addDays(lastClose.d,-30));
      const netChange=start ? lastClose.v-start.v : null;
      const historyLabel=netChange===null?t(42):`${netChange>=0?'+':''}${compact(netChange)} · ${t(31)}`;
      metric('balance',balance,{text:historyLabel},liveTreasury?t(28):`${t(29)} · ${dateLabel(asOf)}`,closes,40);
      document.getElementById('ov-balance-delta').title=lastClose?`${wording[2]} ${dateLabel(lastClose.d)} ET`:'';
      const delta=latest&&previous&&addDays(previous.d,1)===latest.d?change(latest.v,previous.v):null;
      metric('inflow',latest?.v,{text:delta===null?(latest?wording[3]:t(32)):`${delta>=0?'+':''}${delta.toFixed(1)}% · ${t(30)}`,direction:delta===null?'neutral':delta>=0?'up':'down'},latest?`${dateLabel(latest.d)} · ET`:t(32),days,41);
      // Rolling live values are timestamped, never compared with daily totals.
      const market=typeof MARKET_ACTIVITY!=='undefined'?MARKET_ACTIVITY:null;
      const live=market?.live;
      const stamp=market?.liveAt?.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'UTC'});
      const volumes=market?.volume||[],oi=market?.oi?.map(r=>({d:r.d,v:r.v*2}))||[];
      const observation=(key,rows,history)=>{
        const value=key==='volume'?live?.volume24h:live?.oi;
        const isLive=Number.isFinite(value)&&!!stamp;
        const saved=rows.at(-1);
        const fallback=key==='volume'?MKT.vol.d1:MKT.oi;
        metric(key,isLive?value:saved?.v??fallback,{text:isLive?`${wording[2]} ${stamp} UTC`:saved?`${dateLabel(saved.d)} UTC`:t(27)},isLive?t(26):t(27),rows,history);
      };
      observation('volume',volumes,38);observation('oi',oi,39);
      const labels=windowLabels[language()];
      periods.setAttribute('aria-label', {en:'Overview timeframe',ko:'Overview 기간',zh:'概览时间范围'}[language()]);
      periodButtons.forEach((button,i)=>{if(button.textContent!==labels[i])button.textContent=labels[i];});
      const signed=n=>Number.isFinite(n)?(n>0?'+':'')+compact(n):'—';
      const diff=(end,start)=>Number.isFinite(end)&&Number.isFinite(start)?end-start:null;
      const utcToday=new Date().toISOString().slice(0,10);
      const volumeDays=new Map(volumes.map(row=>[row.d,row.v]));
      const volume30=Array.from({length:30},(_,i)=>volumeDays.get(addDays(utcToday,-i-1)));
      const savedVolume=BIWEEKLY_HISTORY.findLast(row=>Number.isFinite(row.totalVolume));
      const rollingInflow=document.getElementById('ac24h')?.textContent.trim()||'—';
      const fromFirst=diff(balance,closes[0]?.v);
      const oiLatest=oi.findLast(row=>row.d<utcToday);
      const oiPrior=days=>oiLatest&&oi.find(row=>row.d===addDays(oiLatest.d,-days));
      const windows={
        balance:[rollingInflow,signed(netChange),signed(fromFirst)],
        inflow:[rollingInflow,signed(netChange),signed(fromFirst)],
        volume:[compact(live?.volume24h),compact(volume30.every(Number.isFinite)?volume30.reduce((sum,v)=>sum+v,0):null),compact(Number.isFinite(live?.cumulativeVolume)?live.cumulativeVolume:savedVolume?.totalVolume)],
        oi:[signed(diff(oiLatest?.v,oiPrior(1)?.v)),signed(diff(oiLatest?.v,oiPrior(30)?.v)),signed(diff(oiLatest?.v,oi[0]?.v))]
      };
      for(const [key,values] of Object.entries(windows)){
        const isChange=key==='balance'||key==='oi';
        values.forEach((value,i)=>{
          const name=key==='oi'&&i!==1?labels[i===0?5:4]:isChange?labels[i]+' · '+labels[3]:labels[i];
          text(`ov-${key}-window-label-${i}`,name);
          text(`ov-${key}-window-${i}`,value);
        });
      }
      const volumeAll=document.getElementById('ov-volume-window-2');
      volumeAll.title=Number.isFinite(live?.cumulativeVolume)?t(26):dateLabel(savedVolume?.asOf);
      const oiAll=document.getElementById('ov-oi-window-2');
      oiAll.title=oiLatest&&oi.length?`${dateLabel(oi[0].d)} → ${dateLabel(oiLatest.d)} UTC`:'';

      if(latest){
        text('ov-flow-date',`${t(11)} · ${dateLabel(latest.d)} ET`);
        const share=spreadShareAt(latest.d).rate;
        const spread=share>0?latest.v/share:null;
        const estimate=spread!==null&&spread>=0?dailyHedgingEstimate(latest.d,spread,spread-latest.v):null;
        const parts=[['treasury',latest.v],['hedging',estimate?.cost],['olp',estimate?.remaining]];
        [['spreads',spread],...parts].forEach(([key,value])=>text(`ov-flow-${key}`,exact(value)));
        const showAllocation=spread>0&&parts.every(([,value])=>Number.isFinite(value)&&value>=0);
        allocation.hidden=!showAllocation;
        parts.forEach(([key,value],index)=>{
          const percent=showAllocation?value/spread*100:0;
          allocation.querySelectorAll('i')[index].style.flexBasis=`${percent}%`;
          text(`ov-share-${key}`,showAllocation?`${percent.toFixed(1)}%`:'');
        });
      }else{
        text('ov-flow-date',t(32));
        allocation.hidden=true;
      }
    }
    // The original renderers own all network/cache policy. Observe only their
    // output, never this component, and coalesce updates into one frame.
    let pending=false;
    const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;render();});}};
    const observer=new MutationObserver(schedule);
    ['totalVal','stamp','headVol24','headOi','dailyBriefRevenue','marketSync','ac24h'].forEach(id=>{
      const node=document.getElementById(id);if(node)observer.observe(node,{childList:true,characterData:true,subtree:true});
    });
    let currentLanguage=language();
    new MutationObserver(()=>{
      if(language()!==currentLanguage){currentLanguage=language();schedule();}
    }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    render();
  }
  // Deferred scripts execute while readyState is interactive. The older shell
  // registers its moves for DOMContentLoaded, so join that queue after it.
  if(document.readyState!=='complete')window.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
