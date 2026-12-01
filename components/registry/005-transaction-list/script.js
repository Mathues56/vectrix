(()=>{
"use strict";
const app=document.querySelector("#payxel");if(!app)return;
const $=(s,r=app)=>r.querySelector(s),$$=(s,r=app)=>[...r.querySelectorAll(s)];
const reduced=matchMedia("(prefers-reduced-motion: reduce)"),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),money=(n,digits=0)=>n.toLocaleString("en-US",{style:"currency",currency:"USD",minimumFractionDigits:digits,maximumFractionDigits:digits});
const state={period:7,paused:false,visible:true,elapsed:0,last:0,frame:0,card:0,selectedBar:2},multipliers={7:1,15:2.1,30:4.25},factor=()=>multipliers[state.period];
const icons={home:'<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>',chart:'<path d="M4 3v17h17M7 15l5-6 4 4 5-8"/>',transactions:'<path d="M3 8h17l-4-4M21 16H4l4 4"/>',card:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',pause:'<path d="M9 5v14M15 5v14"/>',play:'<path d="m8 5 12 7-12 7Z"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',arrow:'<path d="M6 18 18 6M7 6h11v11"/>',request:'<path d="m18 6-12 12M6 7v11h11"/>',send:'<path d="m3 3 18 9-18 9 4-9zM7 12h14"/>',refresh:'<path d="M20 7v5h-5M4 17v-5h5M5 8a8 8 0 0 1 15 4M4 12a8 8 0 0 0 15 4"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',contactless:'<path d="M5 9a4 4 0 0 1 0 6M9 6a8 8 0 0 1 0 12M13 3a12 12 0 0 1 0 18"/>'};
function icon(name){return '<svg class="px-icon" viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||"")+'</svg>'}
$$("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
/* Dialog System */
const dialog=$("#detail-dialog");
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c])}
function detail(label,value){return '<div class="px-detail-row"><span>'+escapeHTML(label)+'</span><strong>'+escapeHTML(value)+'</strong></div>'}
function openDialog(title,content){$("#detail-title").textContent=title;$("#detail-body").innerHTML=content;if(!dialog.open)dialog.showModal()}
$("#close-dialog").onclick=()=>dialog.close();
/* Transaction Records */
const transactions=[["Invoice #204","Today · 09:41",842,"#4260a9"],["Digital services","Today · 08:24",-129,"#a47a38"],["Subscription","Yesterday",349,"#7653b2"],["Cloud services","Yesterday",-89,"#475c72"]];
function renderTransactions(){$("#transaction-list").innerHTML=transactions.map((r,i)=>'<button class="px-transaction" data-transaction="'+i+'"><span class="px-transaction-icon" style="--color:'+r[3]+'">'+icon("transactions")+'</span><span class="px-transaction-info"><strong>'+r[0]+'</strong><small>'+r[1]+'</small></span><span class="px-transaction-amount '+(r[2]<0?"negative":"")+'">'+(r[2]>0?"+":"")+money(r[2],2)+'</span></button>').join("");$$("[data-transaction]").forEach(button=>button.onclick=()=>{const r=transactions[Number(button.dataset.transaction)];openDialog(r[0],detail("Amount",money(r[2],2))+detail("Date",r[1])+"<p>Fictional transaction record.</p>")})}
function showAllTransactions(){openDialog("Transaction history",transactions.map(r=>detail(r[0],money(r[2],2))).join("")+"<p>All records are fictional.</p>")}
$("#view-transactions").onclick=showAllTransactions;renderTransactions();
})();
