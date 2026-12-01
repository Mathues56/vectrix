(()=>{
"use strict";
const app=document.querySelector("#aurevia");if(!app||app.dataset.ready)return;app.dataset.ready="true";
const $=(s,r=app)=>r.querySelector(s),$$=(s,r=app)=>[...r.querySelectorAll(s)],clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),reduced=matchMedia("(prefers-reduced-motion: reduce)");
const state={factor:1,period:6,selected:null,paused:false,insight:0};
/* 01. Native SVG icon system */
const icons={grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',sparkles:'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M20 2v4M18 4h4"/>',swap:'<path d="M3 7h18m-5-5 5 5-5 5 M21 17H3m5-5-5 5 5 5"/>',wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M16 10h5v5h-5z"/>',chart:'<path d="M3 3v18h18 M6 15l5-5 4 3 5-7"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',bell:'<path d="M6 8a6 6 0 0 1 12 0 c0 6 3 7 3 9H3 c0-2 3-3 3-9M10 21h4"/>',send:'<path d="m3 3 18 9-18 9 4-9zM7 12h14"/>',pause:'<path d="M9 5v14M15 5v14"/>',play:'<path d="m7 4 14 8-14 8z"/>',download:'<path d="M12 3v13m-5-5 5 5 5-5 M4 17v4h16v-4"/>',plus:'<path d="M12 5v14M5 12h14"/>',file:'<path d="M6 3h8l4 4v14H6z M9 12h6M9 16h6"/>',settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3 M2 12h3m14 0h3 M5 5l2 2m10 10 2 2 M5 19l2-2M17 7l2-2"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 3 3v2m0 3h.01"/>',refresh:'<path d="M20 7v5h-5M4 17v-5h5 M5 8a8 8 0 0 1 15 4 M4 12a8 8 0 0 0 15 4"/>',chevron:'<path d="m6 9 6 6 6-6"/>',trend:'<path d="m3 17 6-6 4 4 8-9M15 6h6v6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>'};
function icon(name){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||icons.grid)+'</svg>'}
$$("[data-icon]").forEach(element=>element.innerHTML=icon(element.dataset.icon));
/* 04. Numeric motion */
const money=n=>n.toLocaleString("en-US",{style:"currency",currency:"USD",minimumFractionDigits:2,maximumFractionDigits:2}),whole=n=>"$"+Math.round(n).toLocaleString("en-US"),frames=new WeakMap(),values=new WeakMap();
function animate(element,target,format,reset=false){cancelAnimationFrame(frames.get(element));const from=reset?0:values.get(element)??0;if(reduced.matches){values.set(element,target);element.innerHTML=format(target);return}const started=performance.now();function tick(now){const progress=clamp((now-started)/850,0,1),eased=1-Math.pow(1-progress,4),value=from+(target-from)*eased;values.set(element,value);element.innerHTML=format(value);if(progress<1&&element.isConnected)frames.set(element,requestAnimationFrame(tick));else frames.delete(element)}frames.set(element,requestAnimationFrame(tick))}
/* 05. Financial sample data */
const metricData=[["Total Net Worth",128450.80,"wallet","+12.8%","vs. sample period"],["Total Income",8240,"chart","+8.4%","vs. sample period"],["Total Expenses",3180,"wallet","+2.1%","Sample expenses"],["Savings Rate",38.6,"target","+4.2 pts","Goal 40%"]];
/* 14. Universal dialog */
const dialog=$("#dialog");
function modal(title,content){$("#dialogTitle").textContent=title;$("#dialogBody").innerHTML=content;if(!dialog.open)dialog.showModal()}
$("#close").onclick=()=>dialog.close();dialog.addEventListener("click",event=>{if(event.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close()});
/* 15. Workspace modules */
if($("#add"))$("#add").onclick=()=>modal("Transaction preview","<p>This is a visual demonstration. No banking account is connected. No transaction can be executed.</p>");
function showNotifications(){modal("Notifications","<p>No notifications in the sample workspace.</p>")}
if($("#bell"))$("#bell").onclick=showNotifications;if($("#profile"))$("#profile").onclick=()=>modal("Workspace Profile",'<div class="detail-row"><span>Name</span><b>James Anderson</b></div><div class="detail-row"><span>Role</span><b>Demo Advisor</b></div><div class="detail-row"><span>Workspace</span><b>Aurevia</b></div><div class="detail-row"><span>Data source</span><b>Synthetic</b></div>');
/* 18. Report export */
function getReportRows(){return [["Metric","Sample value"],...metricData.map((metric,index)=>[metric[0],(metric[1]*(index===3?1:state.factor)).toFixed(2)+(index===3?"%":"")]),["Savings",(24850*state.factor).toFixed(2)],["Chart period",state.period+" months"],["Data source","Synthetic demonstration"]]}
function exportCSV(){const csv=getReportRows().map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(",")).join("\n"),blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="aurevia-signature-v3-demo.csv";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Sample report download requested")}
if($("#export"))$("#export").onclick=exportCSV;
function showReport(){modal("Sample Financial Report",metricData.map((metric,index)=>'<div class="detail-row"><span>'+metric[0]+'</span><b>'+(index===3?metric[1]+"%":money(metric[1]*state.factor))+'</b></div>').join("")+'<p>All report values are synthetic.</p><button class="control gold" id="download-report">'+icon("download")+'Export CSV</button>');$("#download-report").onclick=exportCSV}
/* 19. Toast */
let toastTimer=0;function toast(message){const element=$("#toast");clearTimeout(toastTimer);element.textContent=message;element.hidden=false;toastTimer=setTimeout(()=>element.hidden=true,2300)}

})();
