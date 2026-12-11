/* Export rendered analytics plots without capturing navigation or controls. */
(function(){
  'use strict';
  const plots='svg.chart, svg[id][viewBox], canvas[id], .rw-operating-bars, .olp-report-bars';
  const styles=['fill','fill-opacity','stroke','stroke-width','stroke-dasharray','stroke-linecap','stroke-linejoin','stroke-opacity','opacity','font-family','font-size','font-weight','text-anchor','dominant-baseline','visibility','display','color'];
  const mounted=new WeakSet();

  function nameOf(plot){
    const panel=plot.closest('article, .interval-block, .card, .rw-block, section');
    return panel?.querySelector('h2,h3,h4')?.textContent.trim()||plot.getAttribute('aria-label')||'Variational chart';
  }

  async function drawSvg(ctx,plot,width,height){
    const clone=plot.cloneNode(true);
    clone.querySelectorAll('script,foreignObject').forEach(node=>node.remove());
    const sourceNodes=[plot,...plot.querySelectorAll('*')].filter(node=>!node.closest('script,foreignObject'));
    [clone,...clone.querySelectorAll('*')].forEach((node,index)=>{
      const original=sourceNodes[index];
      if(!original)return;
      const style=getComputedStyle(original);
      styles.forEach(property=>{
        const value=style.getPropertyValue(property);
        if(value)node.style.setProperty(property,value.replace(/url\("[^"]*#/g,'url("#'));
      });
    });
    clone.setAttribute('width',width);
    clone.setAttribute('height',height);
    const svg=new XMLSerializer().serializeToString(clone);
    const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
    try{
      const image=new Image();
      image.src=url;
      await image.decode();
      ctx.drawImage(image,0,0,width,height);
    }finally{URL.revokeObjectURL(url);}
  }

  function drawBars(ctx,plot){
    const bounds=plot.getBoundingClientRect();
    const theme=getComputedStyle(document.body);
    const isOp=plot.classList.contains('rw-operating-bars');
    const dim=theme.getPropertyValue('--v2-dim').trim()||'#8d9ab3';
    if(!isOp){
      ctx.fillStyle=theme.getPropertyValue('--v2-line').trim();
      ctx.fillRect(0,bounds.height/2,bounds.width,1);
    }else{
      ctx.font='11px system-ui';ctx.fillStyle=dim;ctx.strokeStyle=dim;ctx.lineWidth=1;
      plot.querySelectorAll('.rw-op-ticks u').forEach(line=>{
        const r=line.getBoundingClientRect(),label=line.querySelector('s').getBoundingClientRect();
        ctx.globalAlpha=line.classList.contains('zero')?0.6:0.35;ctx.setLineDash(line.classList.contains('zero')?[]:[1,3]);
        ctx.beginPath();ctx.moveTo(r.left-bounds.left,r.top-bounds.top+0.5);ctx.lineTo(r.right-bounds.left,r.top-bounds.top+0.5);ctx.stroke();
        ctx.globalAlpha=1;ctx.setLineDash([]);ctx.textAlign='right';ctx.textBaseline='middle';
        ctx.fillText(line.querySelector('s').textContent,label.right-bounds.left,label.top-bounds.top+label.height/2);
      });
      ctx.textAlign='center';ctx.textBaseline='alphabetic';
      plot.querySelectorAll('.rw-op-x em').forEach(label=>{const r=label.getBoundingClientRect();ctx.fillText(label.textContent,r.left-bounds.left+r.width/2,r.bottom-bounds.top-2);});
      ctx.textAlign='left';
    }
    plot.querySelectorAll('i').forEach(bar=>{
      const rect=bar.getBoundingClientRect();
      ctx.fillStyle=getComputedStyle(bar).backgroundColor;
      ctx.fillRect(rect.left-bounds.left,rect.top-bounds.top,rect.width,rect.height);
      if(isOp){
        const neg=bar.classList.contains('is-negative'),y0=rect.top-bounds.top;
        const val=bar.closest('[data-val]')?.dataset.val;
        const bars=plot.querySelectorAll('i').length;
        if(val&&(bars<=14||bar===plot.querySelector('.rw-op-cols')?.lastElementChild?.querySelector('i'))){
          ctx.save();ctx.font='600 11px system-ui';ctx.fillStyle=theme.getPropertyValue('--v2-text').trim()||'#e9eef6';
          ctx.textAlign='center';ctx.textBaseline=neg?'top':'bottom';
          const tw=ctx.measureText(val).width,cx=Math.min(rect.left-bounds.left+rect.width/2,bounds.width+20-tw/2);
          ctx.fillText(val,cx,neg?y0+rect.height+4:y0-4);ctx.restore();
        }
        const shade=ctx.createLinearGradient(0,neg?y0+rect.height:y0,0,neg?y0:y0+rect.height);
        shade.addColorStop(0,'rgba(207,224,255,0.55)');shade.addColorStop(1,'rgba(207,224,255,0)');
        ctx.fillStyle=shade;ctx.fillRect(rect.left-bounds.left,y0,rect.width,rect.height);
      }
    });
    if(plot.classList.contains('olp-report-bars')){
      ctx.font='11px system-ui';
      ctx.fillStyle=theme.getPropertyValue('--v2-text').trim();
      for(const label of plot.querySelectorAll('time, li>b')){
        const rect=label.getBoundingClientRect();
        ctx.fillText(label.textContent,rect.left-bounds.left,rect.bottom-bounds.top);
      }
    }
  }

  async function save(plot){
    const rect=plot.getBoundingClientRect();
    if(!rect.width||!rect.height)throw new Error('Chart is not visible');
    const width=Math.round(rect.width),height=Math.round(rect.height);
    const canvas=document.createElement('canvas');
    const card=plot.closest('article');
    const txt=sel=>card?.querySelector(sel)?.textContent.trim()||'';
    const headline=txt(':scope>strong')||txt('.ob-big strong');
    const note=txt(':scope>p')||[txt('.ob-title small'),txt('.ob-big .ob-chip')].filter(Boolean).join('  ·  ');
    const extra=(headline?(note?62:42):0)+(plot.classList.contains('rw-operating-bars')?14:0); // big number + caption, and room for bar value labels
    const scale=Math.min(2,4096/Math.max(width+48,height+96+extra));
    canvas.width=Math.round((width+48)*scale);
    canvas.height=Math.round((height+96+extra)*scale);
    const ctx=canvas.getContext('2d');
    if(!ctx)throw new Error('Canvas unavailable');
    ctx.scale(scale,scale);
    const theme=getComputedStyle(document.body);
    ctx.fillStyle=theme.getPropertyValue('--v2-panel').trim()||'#101722';
    ctx.fillRect(0,0,width+48,height+96+extra);
    const title=nameOf(plot);
    ctx.fillStyle=theme.getPropertyValue('--v2-text').trim()||'#fff';
    ctx.font='600 17px system-ui';
    ctx.fillText(title,24,31,width);
    if(headline){
      ctx.font='700 32px system-ui';ctx.fillText(headline,24,76,width);
      if(note){ctx.font='12px system-ui';ctx.fillStyle=theme.getPropertyValue('--v2-dim').trim()||'#8a97ab';ctx.fillText(note,24,98,width);}
    }
    ctx.font='600 12px system-ui';
    ctx.fillStyle=theme.getPropertyValue('--v2-accent').trim()||'#4c9af8';
    ctx.fillText('https://var-metrics.com/',24,height+76+extra);
    ctx.textAlign='right';
    ctx.fillStyle=theme.getPropertyValue('--v2-dim').trim()||'#8a97ab';
    ctx.fillText('MADE BY DEFIDANIEL',width+24,height+76+extra);
    ctx.textAlign='left';
    ctx.translate(24,50+extra);
    ctx.beginPath();ctx.rect(0,plot.classList.contains('rw-operating-bars')?-16:0,width+22,height+(plot.classList.contains('rw-operating-bars')?16:0));ctx.clip();
    if(plot instanceof SVGElement)await drawSvg(ctx,plot,width,height);
    else if(plot instanceof HTMLCanvasElement)ctx.drawImage(plot,0,0,width,height);
    else drawBars(ctx,plot);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob)throw new Error('PNG unavailable');
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=url;link.download='var-metrics-'+(plot.id||title).toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.png';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
  }

  function mount(plot){
    if(mounted.has(plot)||plot.closest('.le-landing, .srv2-landing, .daily-trend')||!plot.parentElement)return;
    if(!plot.classList.contains('chart')&&!plot.matches('.rw-operating-bars,.olp-report-bars')&&plot.getBoundingClientRect().width<160)return;
    mounted.add(plot);
    const button=document.createElement('button');
    button.type='button';button.className='chart-png-button';
    button.setAttribute('aria-label','Save chart as PNG');button.title='Save chart as PNG';
    button.innerHTML='<span class="chart-png-icon" aria-hidden="true"></span>';
    button.addEventListener('click',async()=>{
      button.disabled=true;
      try{await save(plot);}
      catch(error){
        button.title='Could not save chart. Try again.';
        button.setAttribute('aria-label',button.title);
        console.warn('Chart PNG export failed',error);
      }finally{button.disabled=false;}
    });
    const row=document.createElement('div');row.className='chart-png-tools';row.append(button);
    plot.before(row);
  }

  function boot(){
    const main=document.querySelector('#main');
    if(!main)return;
    let pending=false;
    const scan=()=>{pending=false;main.querySelectorAll(plots).forEach(mount);};
    const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(scan);}};
    new MutationObserver(records=>{
      if(records.some(record=>record.type==='attributes'||[...record.addedNodes].some(node=>node.nodeType===1&&(node.matches(plots)||node.querySelector(plots)))))schedule();
    }).observe(main,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
    window.addEventListener('hashchange',schedule);
    scan();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
