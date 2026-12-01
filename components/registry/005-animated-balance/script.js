(()=>{
"use strict";
const app=document.querySelector("#payxel");if(!app)return;
const $=(s,r=app)=>r.querySelector(s),$$=(s,r=app)=>[...r.querySelectorAll(s)];
const reduced=matchMedia("(prefers-reduced-motion: reduce)"),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),money=(n,digits=0)=>n.toLocaleString("en-US",{style:"currency",currency:"USD",minimumFractionDigits:digits,maximumFractionDigits:digits});
const state={period:7,paused:false,visible:true,elapsed:0,last:0,frame:0,card:0,selectedBar:2},multipliers={7:1,15:2.1,30:4.25},factor=()=>multipliers[state.period];
const icons={home:'<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>',chart:'<path d="M4 3v17h17M7 15l5-6 4 4 5-8"/>',transactions:'<path d="M3 8h17l-4-4M21 16H4l4 4"/>',card:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',pause:'<path d="M9 5v14M15 5v14"/>',play:'<path d="m8 5 12 7-12 7Z"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',arrow:'<path d="M6 18 18 6M7 6h11v11"/>',request:'<path d="m18 6-12 12M6 7v11h11"/>',send:'<path d="m3 3 18 9-18 9 4-9zM7 12h14"/>',refresh:'<path d="M20 7v5h-5M4 17v-5h5M5 8a8 8 0 0 1 15 4M4 12a8 8 0 0 0 15 4"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',contactless:'<path d="M5 9a4 4 0 0 1 0 6M9 6a8 8 0 0 1 0 12M13 3a12 12 0 0 1 0 18"/>'};
function icon(name){return '<svg class="px-icon" viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||"")+'</svg>'}
$$("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
/* Number Motion */
const values=new WeakMap(),frames=new WeakMap();
function animateNumber(el,target,format,reset=false){cancelAnimationFrame(frames.get(el));const from=reset?0:values.get(el)??0,start=performance.now();function frame(now){const p=reduced.matches||state.paused?1:clamp((now-start)/950,0,1),ease=1-Math.pow(1-p,4),value=from+(target-from)*ease;values.set(el,value);el.textContent=format(value);if(p<1)frames.set(el,requestAnimationFrame(frame));else frames.delete(el)}frames.set(el,requestAnimationFrame(frame))}
let toastTimer;function toast(message){clearTimeout(toastTimer);$("#toast").textContent=message;$("#toast").hidden=false;toastTimer=setTimeout(()=>$("#toast").hidden=true,2400)}
function moveIndicators(){const filter=$("[data-period].active");if(filter){$("#filter-indicator").style.left=filter.offsetLeft+"px";$("#filter-indicator").style.width=filter.offsetWidth+"px"}}document.fonts?.ready.then(moveIndicators);window.addEventListener("resize",moveIndicators);moveIndicators();
$$("[data-period]").forEach(button=>button.onclick=()=>{state.period=Number(button.dataset.period);$$("[data-period]").forEach(b=>{const active=b===button;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))});moveIndicators();renderDashboard();toast("Period updated: "+state.period+" days")});
function renderDashboard(reset=false){animateNumber($("#total-balance"),375928*factor(),n=>money(n,2),reset)}renderDashboard(true);
})();
