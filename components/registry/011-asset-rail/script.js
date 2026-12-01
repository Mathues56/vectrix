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
/* 11. Numeric interpolation */
function animateQuote(target){cancelAnimationFrame(quoteFrame);if(reduced.matches){shown=target;$("#price").textContent=money(shown);return}const from=shown,start=performance.now();function tick(now){const t=clamp((now-start)/500,0,1),eased=1-Math.pow(1-t,4);shown=from+(target-from)*eased;$("#price").textContent=money(shown);if(t<1)quoteFrame=requestAnimationFrame(tick)}quoteFrame=requestAnimationFrame(tick)}
function select(key){if(!Object.hasOwn(assets,key))return;ticker=key;const asset=assets[key];if($("#assetname")){$("#assetname").textContent=asset[0];$("#description").textContent=key+" · Technology · Sample";$("#assetmark").innerHTML=mark(key);$("#change").textContent=(asset[2]>0?"↗ +":"↘ ")+asset[2]+"% · Demo";$("#change").className=asset[2]>0?"green":"red";animateQuote(asset[1])}$$("[data-asset]").forEach(b=>{b.classList.toggle("active",b.dataset.asset===key);b.setAttribute("aria-pressed",String(b.dataset.asset===key))});if($("#watchrows"))watch();if($("#activityrows"))activity()}
/* 13. Sidebar assets */
$("#railassets").innerHTML=Object.keys(assets).map(key=>'<button data-asset="'+key+'" aria-label="'+assets[key][0]+'">'+mark(key)+'</button>').join("");$$("[data-asset]").forEach(button=>button.onclick=()=>select(button.dataset.asset));
/* 20. Universal dialog */
function modal(title,content){$("#dialogtitle").textContent=title;$("#dialogbody").innerHTML=content;const dialog=$("#dialog");if(!dialog.open)dialog.showModal()}
$("#close").onclick=()=>$("#dialog").close();$("#dialog").addEventListener("click",event=>{if(event.target===$("#dialog")){const rect=$("#dialog").getBoundingClientRect(),outside=event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom;if(outside)$("#dialog").close()}});
/* 21. Interface preview */
function showPreview(){modal("Interface preview","<p>This is a synthetic financial dashboard. No broker is connected and no orders can be executed.</p>")}
if($("#preview"))$("#preview").onclick=showPreview;if($("#about"))$("#about").onclick=showPreview;if($("#bell"))$("#bell").onclick=()=>modal("Notifications","<p>No notifications in this sample workspace.</p>");
function watch(){}function activity(){}select("AAPL");
})();
