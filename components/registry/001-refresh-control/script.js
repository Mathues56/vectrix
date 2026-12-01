(()=>{"use strict";const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];const app=$("#financial-app");const state={theme:"dark"};
const icons={
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2 M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4 M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
moon:'<path d="M20.9 13.3A9 9 0 0 1 10.7 3.1 9 9 0 1 0 20.9 13.3Z"/>',
refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 8A7.5 7.5 0 0 1 20 12 M4 12a7.5 7.5 0 0 0 14.5 4"/>',
download:'<path d="M12 3v12M7 10l5 5 5-5 M4 16v4h16v-4"/>',
chevron:'<path d="m7 10 5 5 5-5"/>',check:'<path d="m5 12 4 4L19 6"/>',activity:'<path d="M3 17l6-7 4 4 8-9"/>',
"up-right":'<path d="M6 18 18 6M7 6h11v11"/>',"down-right":'<path d="m6 6 12 12M7 18h11V7"/>',"down-left":'<path d="M18 6 6 18M6 7v11h11"/>',
candles:'<path d="M6 2v5M6 16v6 M12 2v2M12 13v9 M18 2v9M18 19v3"/><rect x="4" y="7" width="4" height="9" rx="1"/><rect x="10" y="4" width="4" height="9" rx="1"/><rect x="16" y="11" width="4" height="8" rx="1"/>',
eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7 -3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
"eye-off":'<path d="m3 3 18 18M10.6 5.1 C17.6 4 22 12 22 12a17 17 0 0 1-3.5 4 M6 6C3 8 2 12 2 12s3.5 7 10 7 c1.5 0 3-.4 4.2-1"/>',
close:'<path d="m6 6 12 12M18 6 6 18"/>'};
function icon(name,size=24){return '<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||"")+'</svg>'}
function mountIcons(root=document){$$("[data-icon]",root).forEach(el=>{el.innerHTML=icon(el.dataset.icon)})}
mountIcons();
$("#theme-toggle").addEventListener("click",()=>{state.theme=state.theme==="dark"?"light":"dark";app.dataset.theme=state.theme;$("#theme-toggle").innerHTML=icon(state.theme==="dark"?"sun":"moon");$("#theme-toggle").setAttribute("aria-label",state.theme==="dark"?"Switch to light theme":"Switch to dark theme")});
let toastTimer;
function toast(message){clearTimeout(toastTimer);$("#toast-text").textContent=message;$("#toast").hidden=false;toastTimer=setTimeout(()=>{$("#toast").hidden=true},2800)}
let count=0;function renderDashboard(){count++;$("#refresh-count").textContent=count+" sample refreshes";app.dispatchEvent(new CustomEvent("demorefresh",{detail:{count}}));}
$("#refresh-button").addEventListener("click",()=>{const b=$("#refresh-button");b.classList.remove("refreshing");void b.offsetWidth;b.classList.add("refreshing");renderDashboard();$("#update-label").textContent="Demo refreshed";toast("Dashboard refreshed")});
})();
