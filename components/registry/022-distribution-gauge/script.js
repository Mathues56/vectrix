(()=>{
"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],fmt=(n,d=2)=>Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d}),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const assets=[["SPX","S&P 500 Index",5670.98,"indices"],["NDQ","Nasdaq Composite",19581.78,"indices"],["DJI","Dow Jones",42225.32,"indices"],["VIX","Volatility Index",21.51,"indices"],["AAPL","Apple Inc.",223.89,"stocks"],["MSFT","Microsoft",382.14,"stocks"],["NVDA","NVIDIA",110.42,"stocks"],["GOLD","Gold Index",3129.45,"commodities"]].map(([symbol,name,price,category],i)=>({symbol,name,price,category,percent:(i%3?-1:1)*(i+1)*1.3}));
const numbers=Array.from({length:460},(_,i)=>75+i*.16+Math.sin(i*.16)*13+Math.cos(i*.07)*10);
const notify=m=>{let t=$("#toast");if(!t){t=document.createElement("div");t.className="toast";document.body.append(t)}t.textContent=m;t.hidden=false;clearTimeout(notify.t);notify.t=setTimeout(()=>t.hidden=true,1800)};

if($("#distributionGauge")){const els=$("#gaugeSegments");let value=63;function paint(){els.innerHTML=Array.from({length:49},(_,i)=>{const a=Math.PI+i/48*Math.PI;return '<line x1="'+(150+Math.cos(a)*106)+'" y1="'+(124+Math.sin(a)*106)+'" x2="'+(150+Math.cos(a)*94)+'" y2="'+(124+Math.sin(a)*94)+'" stroke="'+(i/48*100<value?"#28c99a":"#353535")+'" stroke-width="3.4" stroke-linecap="round"/>'}).join("");const a=Math.PI+value/100*Math.PI;$("#gaugeMarker").setAttribute("cx",150+Math.cos(a)*84);$("#gaugeMarker").setAttribute("cy",124+Math.sin(a)*84);$("#gaugeValue").textContent=fmt(value,1)+"%";$("#gaugeCaption").textContent="Simulated rising observations"}paint();$("#distributionGauge").addEventListener("click",()=>{value=value>90?20:value+8;paint()})}

})();
