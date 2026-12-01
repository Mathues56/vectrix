(()=>{
"use strict";
const app=document.querySelector("#apex-terminal");if(!app||app.dataset.initialized)return;app.dataset.initialized="true";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),reduced=matchMedia("(prefers-reduced-motion: reduce)");
/* 01. SVG icons */
const icons={grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',swap:'<path d="M3 7h17m-5-5 5 5-5 5 M21 17H4m5-5-5 5 5 5"/>',star:'<path d="m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0 c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4"/>',line:'<path d="M3 3v18h18 M6 15l5-5 4 3 5-7"/>',candles:'<path d="M7 2v5m0 10v5 M17 2v9m0 7v4"/><rect x="4" y="7" width="6" height="10"/><rect x="14" y="11" width="6" height="7"/>',refresh:'<path d="M20 7v5h-5 M4 17v-5h5 M5 8a8 8 0 0 1 15 4 M4 12a8 8 0 0 0 15 4"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',chevron:'<path d="m6 9 6 6 6-6"/>',arrow:'<path d="M6 18 18 6M8 6h10v10"/>'};
function icon(name){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||"")+'</svg>'}
$$("[data-ico]").forEach(el=>el.innerHTML=icon(el.dataset.ico));
/* 02. Synthetic market data */
const assets={AAPL:["Apple Inc",353.40,.56,"#282828","A"],NVDA:["NVIDIA",482.75,.75,"#77a928","N"],TSLA:["Tesla",564.22,.42,"#df4148","T"],MSFT:["Microsoft",812.15,.63,"#292929","M"],AMZN:["Amazon",739.40,-1.23,"#d89e39","a"],INTC:["Intel",38.65,-.21,"#087ac4","i"]},periods=["1D","1W","1M","3M","YTD","1Y","5Y","MAX"];let ticker="AAPL",period=0,mode="candles",compare=false,revision=0,quoteFrame=0,shown=353.40;const money=n=>"$"+n.toFixed(2);
/* 03. Asset marks */
function mark(key){const asset=assets[key],microsoft='<svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true"><path fill="#f35325" d="M0 0h9v9H0z"/><path fill="#81bc06" d="M11 0h9v9h-9z"/><path fill="#05a6f0" d="M0 11h9v9H0z"/><path fill="#ffba08" d="M11 11h9v9h-9z"/></svg>';return '<span class="mark" style="--brand:'+asset[3]+'">'+(key==="MSFT"?microsoft:asset[4])+'</span>'}
/* 04. Deterministic random engine */
function rng(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
/* 05. OHLC series generator */
function series(){const base=assets[ticker][1],seed=[...ticker].reduce((sum,char)=>sum+char.charCodeAt(0),0)+period*137,random=rng(seed),amplitude=base*.006*(1+period*.75),anchors=[-.2,.45,.22,-.95,-.55,.1,.35,.18,1.22,.15,.42,-.6,.1];let last=base;return Array.from({length:58},(_,i)=>{const position=i/57*(anchors.length-1),index=Math.min(anchors.length-2,Math.floor(position)),wave=anchors[index]+(anchors[index+1]-anchors[index])*(position-index),close=base+(wave+(random()-.5)*.44)*amplitude,open=last+(random()-.5)*amplitude*.15;last=close;return{o:open,c:close,h:Math.max(open,close)+random()*amplitude*.24,l:Math.min(open,close)-random()*amplitude*.24,v:12+random()*36}})}
/* 09. Market activity */
function activity(){const random=rng(2981+revision*37+ticker.charCodeAt(0)),base=assets[ticker][1],heading='<div class="tr muted"><span>TIME</span><span>PRICE</span><span>QTY</span><span>ACTION</span></div>',rows=Array.from({length:7},(_,i)=>{const up=random()>.45,value=base+(random()-.5)*2,quantity=12+Math.floor(random()*180),seconds=String((20+i+revision)%60).padStart(2,"0");return '<div class="tr new" style="--delay:'+i*40+'ms"><span class="muted">09:26:'+seconds+'</span><span class="'+(up?"green":"red")+'">'+money(value)+'</span><span>'+quantity+'</span><span class="'+(up?"green":"red")+'">'+(up?"Buy":"Sell")+'</span></div>'}).join("");$("#activityrows").innerHTML=heading+rows}
/* 17. Refresh */
$("#refresh").onclick=()=>{revision++;activity();if(!reduced.matches)$("#refresh").animate([{transform:"rotate(0deg)"},{transform:"rotate(360deg)"}],{duration:500,easing:"cubic-bezier(.22,1,.36,1)"})};
activity();
})();
