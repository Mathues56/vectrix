(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const assets = [
    {id:'BTC',name:'Bitcoin',icon:'₿',base:67420,color:'#ef9e29'},
    {id:'ETH',name:'Ethereum',icon:'Ξ',base:3512,color:'#7488f6'},
    {id:'SOL',name:'Solana',icon:'S',base:181.4,color:'#a16afa'},
    {id:'BNB',name:'BNB Chain',icon:'B',base:612.5,color:'#f1c34a'},
    {id:'LINK',name:'Chainlink',icon:'L',base:26.45,color:'#345bd6'},
    {id:'DOGE',name:'Dogecoin',icon:'Ð',base:.38,color:'#d9b845'},
    {id:'AVAX',name:'Avalanche',icon:'A',base:39.18,color:'#ed6d79'},
    {id:'ARB',name:'Arbitrum',icon:'A',base:1.22,color:'#45a4dc'},
    {id:'UNI',name:'Uniswap',icon:'U',base:13.28,color:'#ef6fb7'}
  ];
  const state = {theme:'dark',asset:'BTC',period:'24H',chart:'volume',search:'',watch:'all',watchDesc:false,movers:'gainers',book:'both',side:'long',type:'market',amount:1000,allocation:50,target:5,connected:false,tick:0,favorites:new Set(['BTC','SOL']),series:[],snapshot:new Map()};
  const fmt = (n,d=2) => Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
  const signed = (n,d=2) => (n>=0?'+':'')+fmt(n,d);
  const baseAsset = () => assets.find(a=>a.id===state.asset);
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  let toastTimer;
  function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
  function generate(asset,period){
    const count=period==='1H'?18:period==='24H'?24:period==='7D'?28:30;
    const seed=[...asset.id].reduce((a,c)=>a+c.charCodeAt(0),period.length*91)+state.tick;
    const rand=rng(seed);let prev=asset.base*(.973+rand()*.05);
    return Array.from({length:count},(_,i)=>{
      const move=Math.sin((i+seed%11)*.64)*.008+(rand()-.48)*.024;
      prev=Math.max(asset.base*.2,prev*(1+move));
      const vol=32+rand()*43+Math.sin(i*.8+seed)*14;
      return {index:i,price:prev,volume:Math.max(8,vol),baseline:40+rand()*40,momentum:move*100};
    });
  }
  function snapshots(){
    for(const a of assets){const series=generate(a,'24H');const last=series.at(-1).price,first=series[0].price;state.snapshot.set(a.id,{price:last,change:(last/first-1)*100,volume:series.reduce((v,b)=>v+b.volume,0)*1e5,series});}
    state.series=generate(baseAsset(),state.period);
  }
  function selectAsset(id){if(!assets.some(a=>a.id===id))return;state.asset=id;state.series=generate(baseAsset(),state.period);$('#assetSelect').value=id;$('#priceInput').value=state.snapshot.get(id).price.toFixed(2);renderAll();}
  function icon(a){return `<span class="asset-badge" style="--badge:${a.color}">${a.icon}</span>`;}
  function changeEl(change){return `<small class="${change>=0?'up':'down'}">${signed(change)}%</small>`;}
  function renderWatch(){
    const rows=assets.filter(a=>{const s=state.snapshot.get(a.id);return (a.id+' '+a.name).toLowerCase().includes(state.search)&&(state.watch==='all'||state.watch==='up'&&s.change>0||state.watch==='favorite'&&state.favorites.has(a.id));});
    rows.sort((a,b)=>state.watchDesc?state.snapshot.get(b.id).change-state.snapshot.get(a.id).change:assets.indexOf(a)-assets.indexOf(b));
    $('#watchCount').textContent=rows.length;
    $('#assetList').innerHTML=rows.map(a=>{const s=state.snapshot.get(a.id);return `<div class="asset-row ${a.id===state.asset?'active':''}"><button class="favorite ${state.favorites.has(a.id)?'on':''}" data-fav="${a.id}" aria-label="Toggle ${a.name} favorite" aria-pressed="${state.favorites.has(a.id)}">★</button><button class="asset-row-select" data-asset="${a.id}" style="display:flex;flex:1;gap:9px;align-items:center;text-align:left;min-width:0;padding:0">${icon(a)}<span class="asset-info"><strong>${a.name}</strong><small>${a.id} / USDT</small></span><span class="asset-price"><strong>$${fmt(s.price,s.price<1?4:2)}</strong>${changeEl(s.change)}</span></button></div>`}).join('')||'<div class="empty">No matching assets.</div>';
  }
  function renderMovers(){let rows=assets.filter(a=>(a.id+' '+a.name).toLowerCase().includes(state.search));if(state.movers==='gainers')rows.sort((a,b)=>state.snapshot.get(b.id).change-state.snapshot.get(a.id).change);if(state.movers==='losers')rows.sort((a,b)=>state.snapshot.get(a.id).change-state.snapshot.get(b.id).change);if(state.movers==='volume')rows.sort((a,b)=>state.snapshot.get(b.id).volume-state.snapshot.get(a.id).volume);$('#moversList').innerHTML=rows.slice(0,4).map(a=>{const s=state.snapshot.get(a.id);return `<button class="mover-row" data-asset="${a.id}">${icon(a)}<span><strong>${a.id}</strong><small>${a.name}</small></span><span class="mover-change">$${fmt(s.price,s.price<1?4:2)}${changeEl(s.change)}</span></button>`}).join('')||'<div class="empty">No matches</div>'}
  function renderChart(){
    const snap=state.snapshot.get(state.asset),data=state.series;
    $('#assetTag').textContent=state.asset+' / USDT';$('#volumeTotal').textContent='$'+fmt(snap.volume/1e6)+'M';$('#volumeDelta').textContent=signed(snap.change)+'%';
    $('#volumeDelta').className='delta '+(snap.change>=0?'up':'down');
    const barMax=Math.max(...data.map(d=>state.chart==='volume'?d.volume:Math.abs(d.momentum)))*1.1;
    const baselineMax=Math.max(...data.map(d=>d.baseline))*1.13;
    $('#chartBars').innerHTML=data.map((d,i)=>{const metric=state.chart==='volume'?d.volume:Math.abs(d.momentum),pct=clamp(metric/barMax*100,3,98),base=clamp(d.baseline/baselineMax*100,4,98),neg=state.chart==='change'&&d.momentum<0;return `<button class="bar-col ${state.chart==='change'?'momentum':''} ${neg?'negative':''}" data-index="${i}" style="--bar:${pct}%;--base:${base}%" aria-label="${state.period} observation ${i+1}, ${state.chart==='volume'?'volume '+fmt(d.volume):'momentum '+signed(d.momentum)+'%'}"><span class="baseline"></span><span class="bar"></span></button>`}).join('');
    const count=data.length;$('#chartAxis').innerHTML=[0,.25,.5,.75,1].map(p=>`<span>${state.period==='1H'?String(Math.round(p*60)).padStart(2,'0')+'m':state.period==='24H'?String(Math.round(p*24)).padStart(2,'0')+':00':state.period==='7D'?'Day '+(1+Math.round(p*6)):'Week '+(1+Math.round(p*3))}</span>`).join('');
    $('#chartTitle').textContent=state.chart==='volume'?'Market pulse':'Market momentum';$('#chartUpdated').textContent='Updated '+new Date().toLocaleTimeString('en-GB');
  }
  function renderBook(){
    const price=state.snapshot.get(state.asset).price;
    const step=price>=10000?2.6:price>=100?0.15:0.004;
    const rand=rng(900+state.asset.charCodeAt(0)+state.tick);
    const spread=step*2;$('#spread').textContent=fmt(spread,price<100?4:2);$('#midprice').textContent=fmt(price,price<1?4:2);
    let rows=Array.from({length:8},(_,i)=>{const side=i%2===0?'bid':'ask',index=Math.floor(i/2)+1,size=(rand()*3+.25)*(price>=1000?.35:10),level=price+(side==='bid'?-1:1)*index*step;return {side,size,level,total:size*level,depth:rand()*70+15};});
    const total=rows.reduce((sum,r)=>sum+r.size,0);$('#depth').textContent=fmt(total)+' units';
    rows=rows.filter(r=>state.book==='both'||r.side===state.book);
    $('#bookRows').innerHTML=rows.map(r=>`<div class="book-row ${r.side}" role="row" style="--depth:${r.depth}%;--depthcolor:${r.side==='bid'?'#2b633e25':'#71313a27'}"><span>${fmt(r.level,price<1?4:2)}</span><span class="numeric">${fmt(r.size,4)}</span><span class="numeric">${fmt(r.total)}</span><span>${r.side==='bid'?'Bid':'Ask'}</span></div>`).join('');
  }
  function sparklineSVG(values){const w=260,h=54,p=4,low=Math.min(...values),high=Math.max(...values),range=high-low||1,points=values.map((v,i)=>[p+i/(values.length-1)*(w-2*p),p+(high-v)/range*(h-2*p)]),line=points.map(([x,y])=>x.toFixed(1)+','+y.toFixed(1)).join(' '),path='M'+points.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join(' L');return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c3ff39" stop-opacity=".27"/><stop offset="1" stop-color="#c3ff39" stop-opacity="0"/></linearGradient></defs><path d="${path} L${w-p} ${h} L${p} ${h} Z" fill="url(#sparkFill)"/><polyline points="${line}" fill="none" stroke="#c3ff39" stroke-width="1.7" vector-effect="non-scaling-stroke"/></svg>`}
  function renderSummary(){const s=state.snapshot.get(state.asset),values=s.series.map(d=>d.price),a=baseAsset(),high=Math.max(...values),low=Math.min(...values);$('#summarySymbol').textContent=a.id;$('#stripAsset').textContent=a.id+' / USDT';$('#stripPrice').textContent='$'+fmt(s.price,s.price<1?4:2);$('#stripChange').textContent=signed(s.change)+'%';$('#stripChange').className=s.change>=0?'up':'down';$('#summaryPrice').textContent='$'+fmt(s.price,s.price<1?4:2);$('#summaryChange').textContent=signed(s.change)+'% · simulated';$('#summaryChange').className='delta '+(s.change>=0?'up':'down');$('#dayHigh').textContent=fmt(high);$('#dayLow').textContent=fmt(low);$('#volatility').textContent=fmt((high-low)/Math.max(.01,low)*100)+'%';$('#liquidity').textContent=s.volume>1e7?'Elevated':'Normal';$('#sparkline').innerHTML=sparklineSVG(values)}
  function renderScenario(){const s=state.snapshot.get(state.asset),price=state.type==='market'?s.price:Math.max(.01,Number($('#priceInput').value)||s.price),amount=clamp(Number($('#amountInput').value)||0,0,1000000),alloc=state.allocation/100,target=clamp(Number($('#targetInput').value)||0,0,100),units=price>0?amount*alloc/price:0,impact=amount*alloc*target/100*(state.side==='long'?1:-1),result=amount*alloc+impact;$('#priceInput').disabled=state.type==='market';if(state.type==='market')$('#priceInput').value=s.price.toFixed(s.price<1?4:2);$('#units').textContent=fmt(units,4);$('#impact').textContent=signed(impact)+' USDT';$('#impact').style.color=impact>=0?'var(--green)':'var(--red)';$('#outcome').textContent=fmt(result)+' USDT';$('#allocationValue').textContent=state.allocation+'%';}
  function renderAll(){renderWatch();renderMovers();renderChart();renderBook();renderSummary();renderScenario();}
  function toast(message){const el=$('#toast');el.textContent=message;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2500)}
  function switchGroup(parent,attribute,value){$$('#'+parent+' [data-'+attribute+']').forEach(b=>{const active=b.dataset[attribute]===value;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))})}
  $('#assetList').addEventListener('click',e=>{const fav=e.target.closest('[data-fav]');if(fav){const id=fav.dataset.fav;if(state.favorites.has(id))state.favorites.delete(id);else state.favorites.add(id);renderWatch();return;}const b=e.target.closest('[data-asset]');if(b)selectAsset(b.dataset.asset)});
  $('#moversList').addEventListener('click',e=>{const b=e.target.closest('[data-asset]');if(b)selectAsset(b.dataset.asset)});
  $('#watchFilters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;state.watch=b.dataset.filter;switchGroup('watchFilters','filter',state.watch);renderWatch()});
  $('#sortWatch').onclick=()=>{state.watchDesc=!state.watchDesc;renderWatch()};
  $('#moversTabs').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;state.movers=b.dataset.mode;switchGroup('moversTabs','mode',state.movers);renderMovers()});
  $('#chartMode').addEventListener('click',e=>{const b=e.target.closest('[data-chart]');if(!b)return;state.chart=b.dataset.chart;switchGroup('chartMode','chart',state.chart);renderChart()});
  $('#periods').addEventListener('click',e=>{const b=e.target.closest('[data-period]');if(!b)return;state.period=b.dataset.period;state.series=generate(baseAsset(),state.period);switchGroup('periods','period',state.period);renderChart()});
  $('#bookModes').addEventListener('click',e=>{const b=e.target.closest('[data-book]');if(!b)return;state.book=b.dataset.book;switchGroup('bookModes','book',state.book);renderBook()});
  $('#scenarioMode').addEventListener('click',e=>{const b=e.target.closest('[data-side]');if(!b)return;state.side=b.dataset.side;switchGroup('scenarioMode','side',state.side);renderScenario()});
  $('#orderTypes').addEventListener('click',e=>{const b=e.target.closest('[data-type]');if(!b)return;state.type=b.dataset.type;switchGroup('orderTypes','type',state.type);renderScenario()});
  $('#assetSelect').onchange=e=>selectAsset(e.target.value);['priceInput','amountInput','targetInput'].forEach(id=>$('#'+id).addEventListener('input',renderScenario));
  $('#allocation').oninput=e=>{state.allocation=Number(e.target.value);renderScenario()};
  $('#search').oninput=e=>{state.search=e.target.value.trim().toLowerCase();renderWatch();renderMovers()};
  document.addEventListener('keydown',e=>{const t=e.target;if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(t.tagName)){e.preventDefault();$('#search').focus()}if(e.key==='Escape'&&document.activeElement===$('#search')){$('#search').blur();$('#search').value='';state.search='';renderWatch();renderMovers()}});
  $('#chartBars').addEventListener('pointermove',e=>{const bar=e.target.closest('[data-index]');const tooltip=$('#barTooltip');if(!bar){tooltip.hidden=true;return}const i=Number(bar.dataset.index),d=state.series[i],bounds=$('#chartArea').getBoundingClientRect(),rect=bar.getBoundingClientRect(),val=state.chart==='volume'?fmt(d.volume)+' volume':signed(d.momentum)+'% momentum';tooltip.innerHTML='<strong>'+val+'</strong><span>Observation '+(i+1)+' / '+state.series.length+'</span>';tooltip.hidden=false;const x=rect.left-bounds.left+rect.width/2;tooltip.style.left=clamp(x-60,24,Math.max(24,bounds.width-150))+'px';tooltip.style.top=clamp(rect.top-bounds.top-50,6,155)+'px'});
  $('#chartBars').addEventListener('pointerleave',()=>$('#barTooltip').hidden=true);
  $('#chartBars').addEventListener('focusin',e=>{const b=e.target.closest('[data-index]');if(!b)return;const d=state.series[Number(b.dataset.index)];$('#barTooltip').innerHTML='<strong>'+fmt(d.volume)+' volume</strong><span>Observation '+(d.index+1)+'</span>';$('#barTooltip').hidden=false;$('#barTooltip').style.left='40%';$('#barTooltip').style.top='12px'});
  $('#chartBars').addEventListener('focusout',()=>$('#barTooltip').hidden=true);
  $('#refresh').onclick=()=>{state.tick++;snapshots();if(state.type==='market')$('#priceInput').value=state.snapshot.get(state.asset).price.toFixed(2);renderAll();toast('New fictional market snapshot generated')};
  function applyTheme(theme){
    state.theme=theme==='light'?'light':'dark';
    $('#app').dataset.theme=state.theme;
    document.documentElement.dataset.theme=state.theme;
    const light=state.theme==='light';
    $('#toggleTheme').setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');
    $('#toggleTheme').setAttribute('aria-pressed',String(light));
    $('#toggleTheme use').setAttribute('href',light?'#i-moon':'#i-sun');
    document.querySelector('#themeMeta')?.setAttribute('content',light?'#f3f5ef':'#111211');
    try{localStorage.setItem('vectrix-fluxgrid-theme-v2',state.theme)}catch{}
  }
  $('#toggleTheme').onclick=()=>{applyTheme(state.theme==='dark'?'light':'dark');toast(state.theme==='light'?'Light mode enabled':'Dark mode enabled')};
  function setProfileMenu(open){$('#profileMenu').hidden=!open;$('#profileButton').setAttribute('aria-expanded',String(open))}
  $('#profileButton').onclick=e=>{e.stopPropagation();setProfileMenu($('#profileMenu').hidden)};
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.profile-control'))setProfileMenu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')setProfileMenu(false)});
  $('#connect').onclick=()=>{state.connected=!state.connected;$('#connect span').textContent=state.connected?'Disable demo profile':'Activate demo profile';toast(state.connected?'Local demo profile enabled. No wallet connected.':'Demo profile reset')};
  $('#previewScenario').onclick=()=>{renderScenario();toast('Scenario calculated locally. No order was placed.')};
  $$('.mobile-tabs [data-scroll]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.scroll)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'}));
  assets.forEach(a=>{const opt=document.createElement('option');opt.value=a.id;opt.textContent=a.id+' / USDT';$('#assetSelect').append(opt)});
  function tickClock(){$('#marketClock').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'UTC'})+' UTC'}
  try{applyTheme(localStorage.getItem('vectrix-fluxgrid-theme-v2')||'dark')}catch{applyTheme('dark')}
  tickClock();snapshots();$('#assetSelect').value=state.asset;$('#priceInput').value=state.snapshot.get(state.asset).price.toFixed(2);renderAll();
  const clock=setInterval(tickClock,1000);
  const simulate=setInterval(()=>{if(document.hidden)return;state.tick++;snapshots();if(state.type==='market')$('#priceInput').value=state.snapshot.get(state.asset).price.toFixed(2);renderAll()},12000);
  window.addEventListener('pagehide',e=>{if(!e.persisted){clearInterval(clock);clearInterval(simulate);clearTimeout(toastTimer)}});
})();
