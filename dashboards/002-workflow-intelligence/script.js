(() => {
"use strict";
const app=document.querySelector("#workflow-app");
if(!app){console.error("Workflow dashboard HTML not found.");return}
const $=(s,r=app)=>r.querySelector(s),$$=(s,r=app)=>[...r.querySelectorAll(s)];
const state={range:7,year:2026,theme:"light",operations:true,transfer:true,scenarios:[]};
const icons={
plus:'<path d="M12 5v14M5 12h14"/>',
home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
network:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4M9 13l6 4"/>',
puzzle:'<path d="M4 4h6v3a2 2 0 1 0 4 0V4h6v6h-3 a2 2 0 1 0 0 4h3v6h-6v-3a2 2 0 1 0-4 0v3H4v-6 h3a2 2 0 1 0 0-4H4z"/>',
link:'<path d="m10 13 4-4M8 16l-2 2a4 4 0 0 1-6-6l5-5 a4 4 0 0 1 6 0M16 8l2-2a4 4 0 0 1 6 6l-5 5 a4 4 0 0 1-6 0" transform="translate(1 1) scale(.9)"/>',
globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
more:'<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
book:'<path d="M3 5h5a4 4 0 0 1 4 4v12 a4 4 0 0 0-4-4H3zM21 5h-5a4 4 0 0 0-4 4v12 a4 4 0 0 1 4-4h5z"/>',
rocket:'<path d="M8 16c-3 0-4 2-4 4 3 0 5-1 5-4 M9 15c0-7 5-12 12-12 0 7-5 12-12 12z M9 10H5l-2 5h6M14 15v6l5-2v-6"/><circle cx="16" cy="8" r="2"/>',
help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 1-1 2-1 2M12 17h.01"/>',
users:'<circle cx="9" cy="7" r="3"/><path d="M3 19v-2a6 6 0 0 1 12 0v2 M16 4a3 3 0 0 1 0 6M17 13a5 5 0 0 1 4 5"/>',
sparkles:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5 L12 21l-2.5-6.5L3 12l6.5-2.5zM20 2v4M18 4h4"/>',
settings:'<circle cx="12" cy="12" r="3"/><path d="m9 3-1 3-3 1-2 4 2 3v4l4 2 3-1 3 1 4-2v-4l2-3-2-4-3-1-1-3z"/>',
transfer:'<path d="M4 8h16m-4-4 4 4-4 4 M20 16H4m4-4-4 4 4 4"/>',
"up-right":'<path d="M6 18 18 6M7 6h11v11"/>',
"arrow-right":'<path d="M4 12h16m-6-6 6 6-6 6"/>',
chart:'<path d="M4 20h16M5 20v-7h4v7 M10 20V9h4v11M15 20V4h4v16"/>',
chevron:'<path d="m7 10 5 5 5-5"/>',
refresh:'<path d="M20 7v5h-5M4 17v-5h5 M5 8a8 8 0 0 1 15 4M4 12a8 8 0 0 0 15 4"/>',
message:'<path d="M3 4h14v11H8l-5 4z M20 8h1v12l-4-3h-3"/>',
academy:'<path d="m2 9 10-5 10 5-10 5z M6 11v6l6 3 6-3v-6M22 9v7"/>',
file:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
close:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m5 12 4 4L19 6"/>'};
function icon(name){return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||"")+'</svg>'}
function mountIcons(root=app){$$("[data-icon]",root).forEach(el=>{el.innerHTML=icon(el.dataset.icon)})}
mountIcons();
const datasets={
1:{operations:116,transfer:24,points:[21,35,58,70,42,63,85,54],transferPoints:[9,15,26,32,18,29,39,24],labels:["00h","03h","06h","09h","12h","15h","18h","21h"]},
7:{operations:780,transfer:163,points:[87,56,72,null,87,null,67],transferPoints:[44,28,21,null,44,null,41],labels:["D1","D2","D3","D4","D5","D6","D7"]},
15:{operations:853,transfer:237,points:[72,53,85,96,65,52,null,90],transferPoints:[35,24,48,55,29,25,null,51],labels:["D1","D3","D5","D7","D9","D11","D13","D15"]},
30:{operations:924,transfer:392,points:[93,78,65,90,85,62,94,72],transferPoints:[58,49,35,51,47,32,59,44],labels:["D1","D5","D9","D13","D17","D21","D25","D30"]}};
function getData(){const s=datasets[state.range],f=state.year===2026?1:state.year===2025?.85:.69;const scale=a=>a.map(v=>v===null?null:Math.round(v*f));return{operations:Math.round(s.operations*f),transfer:Math.round(s.transfer*f),points:scale(s.points),transferPoints:scale(s.transferPoints),labels:s.labels}}
function renderMeter(selector,value,maximum){const root=$(selector),p=Math.max(0,Math.min(100,value/maximum*100));root.setAttribute("role","meter");root.setAttribute("aria-valuemin","0");root.setAttribute("aria-valuemax",String(maximum));root.setAttribute("aria-valuenow",String(value));root.innerHTML=Array.from({length:8},(_,i)=>{const fill=Math.max(0,Math.min(100,p*8-i*100));return '<div class="wf-segment"><span class="wf-segment-fill" style="width:'+fill+'%;animation-delay:'+(i*35)+'ms"></span></div>'}).join("")}
function renderMetrics(){const d=getData();for(const [key,max] of [["operations",1000],["transfer",512]]){$("#"+key+"-value").textContent=d[key].toLocaleString("en-US");$("#"+key+"-percent").textContent=Math.round(d[key]/max*100)+"%";renderMeter("#"+key+"-meter",d[key],max)}}
const filterRoot=$("#date-filters");
function moveIndicator(){const active=$("button.active",filterRoot),indicator=$(".wf-filter-indicator",filterRoot);if(!active||!indicator)return;indicator.style.left=active.offsetLeft+"px";indicator.style.width=active.offsetWidth+"px"}
function selectRange(range){if(!datasets[range])return;state.range=range;$$("[data-range]").forEach(b=>{const selected=Number(b.dataset.range)===range;b.classList.toggle("active",selected);b.setAttribute("aria-pressed",String(selected))});moveIndicator();renderDashboard()}
$$("[data-range]").forEach(b=>b.addEventListener("click",()=>selectRange(Number(b.dataset.range))));document.fonts?.ready.then(moveIndicator);
const dropdowns=$$(".wf-dropdown");
function closeDropdown(root,restoreFocus=false){const trigger=$(".wf-menu-trigger",root),menu=$(".wf-menu",root);menu.hidden=true;root.classList.remove("open");trigger.setAttribute("aria-expanded","false");if(restoreFocus)trigger.focus()}
function closeAllDropdowns(){dropdowns.forEach(r=>closeDropdown(r))}
dropdowns.forEach(root=>{const trigger=$(".wf-menu-trigger",root),menu=$(".wf-menu",root),options=$$("button",menu);
function open(){closeAllDropdowns();menu.hidden=false;root.classList.add("open");trigger.setAttribute("aria-expanded","true")}
trigger.addEventListener("click",()=>menu.hidden?open():closeDropdown(root));
root.addEventListener("keydown",e=>{if(e.key==="Escape"){closeDropdown(root,true);return}if(e.key!=="ArrowDown"&&e.key!=="ArrowUp")return;e.preventDefault();if(menu.hidden){open();options[0]?.focus();return}const i=options.indexOf(document.activeElement),step=e.key==="ArrowDown"?1:-1;options[i<0?0:(i+step+options.length)%options.length]?.focus()});
root.addEventListener("focusout",e=>{if(e.relatedTarget&&!root.contains(e.relatedTarget))closeDropdown(root)});
options.forEach(b=>b.addEventListener("click",()=>closeDropdown(root,true)))});
document.addEventListener("pointerdown",e=>dropdowns.forEach(r=>{if(!r.contains(e.target))closeDropdown(r)}));
$$("[data-year]").forEach(b=>b.addEventListener("click",()=>{state.year=Number(b.dataset.year);$("#year-label").textContent=state.year;$$("[data-year]").forEach(o=>o.classList.toggle("selected",o===b));renderDashboard()}));
function renderChart(){
const root=$("#statistics-chart"),d=getData(),compact=root.clientWidth<450,width=compact?400:700,height=compact?260:290,margin={left:34,right:15,top:15,bottom:31},plotHeight=height-margin.top-margin.bottom,plotWidth=width-margin.left-margin.right,bottom=height-margin.bottom,spacing=plotWidth/d.points.length,barWidth=Math.min(32,spacing*.48);
const grid=Array.from({length:11},(_,i)=>{const y=margin.top+i*plotHeight/10;return '<line x1="'+margin.left+'" y1="'+y+'" x2="'+(width-margin.right)+'" y2="'+y+'" stroke="var(--line)" stroke-width=".65"/><text x="'+(margin.left-10)+'" y="'+(y+3)+'" font-size="9" text-anchor="end" fill="var(--muted)">'+(1-i/10).toFixed(1)+'</text>'}).join("");
const bars=d.points.map((operations,i)=>{const transfer=d.transferPoints[i],center=margin.left+spacing*(i+.5),x=center-barWidth/2,empty=operations===null;let graphic="";
function capsule(value,fill,dot,delay){const h=value/100*plotHeight;return '<g class="wf-capsule" style="animation-delay:'+delay+'ms"><rect x="'+x+'" y="'+(bottom-h)+'" width="'+barWidth+'" height="'+h+'" rx="'+(barWidth/2)+'" fill="'+fill+'"/><circle cx="'+center+'" cy="'+(bottom-h+Math.min(barWidth/2,h/2))+'" r="'+Math.min(barWidth*.17,h*.2)+'" fill="'+dot+'"/></g>'}
if(empty){graphic='<rect x="'+x+'" y="'+margin.top+'" width="'+barWidth+'" height="'+plotHeight+'" rx="'+(barWidth/2)+'" fill="none" stroke="var(--muted)" stroke-opacity=".6" stroke-dasharray="4 4"/><circle cx="'+center+'" cy="'+(margin.top+barWidth/2)+'" r="4.5" fill="var(--muted)" opacity=".65"/>'}
else{if(state.operations)graphic+=capsule(operations,"var(--chart-carbon)","var(--raised)",i*45);if(state.transfer&&transfer>0)graphic+=capsule(transfer,"#edff9a","#17181a",100+i*45)}
return graphic+'<text x="'+center+'" y="'+(height-8)+'" text-anchor="middle" font-size="'+(compact?9:10)+'" fill="var(--muted)">'+d.labels[i]+'</text><rect class="wf-hit" x="'+(center-spacing/2)+'" y="'+margin.top+'" width="'+spacing+'" height="'+plotHeight+'" fill="transparent" tabindex="0" data-index="'+i+'" data-operations="'+(empty?"":operations)+'" data-transfer="'+(empty?"":transfer)+'" aria-label="'+d.labels[i]+': '+(empty?"No data":"Operations "+operations+" percent, transfer "+transfer+" percent")+'"/>'}).join("");
root.innerHTML='<svg viewBox="0 0 '+width+' '+height+'" role="group" aria-label="Workflow usage statistics">'+grid+'<g id="wf-crosshair" opacity="0"><line x1="0" x2="0" y1="'+margin.top+'" y2="'+bottom+'" stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 4"/></g>'+bars+'</svg><div class="wf-chart-tooltip" role="tooltip"></div>';
bindChartInteractions({root,width,spacing,margin,labels:d.labels})}
function bindChartInteractions({root,width,spacing,margin,labels}){const tooltip=$(".wf-chart-tooltip",root),crosshair=$("#wf-crosshair",root),svg=$("svg",root),hits=$$(".wf-hit",root);
function hide(){tooltip.classList.remove("visible");crosshair.setAttribute("opacity","0")}
function show(node){const i=Number(node.dataset.index),o=node.dataset.operations,t=node.dataset.transfer;tooltip.innerHTML='<strong>'+labels[i]+'</strong>'+(o===""?"No data available":[state.operations?"Operations: "+o+"%":"",state.transfer?"Data transfer: "+t+"%":""].filter(Boolean).join("<br>"));tooltip.classList.add("visible");const center=margin.left+spacing*(i+.5);crosshair.setAttribute("opacity",".6");crosshair.setAttribute("transform","translate("+center+" 0)");const scale=svg.getBoundingClientRect().width/width,half=tooltip.offsetWidth/2;tooltip.style.left=Math.max(half+4,Math.min(root.clientWidth-half-4,center*scale))+"px";tooltip.style.top=Math.max(tooltip.offsetHeight*1.15,45)+"px"}
hits.forEach((node,i)=>{["pointerenter","pointermove","focus","click"].forEach(n=>node.addEventListener(n,()=>show(node)));node.addEventListener("pointerleave",hide);node.addEventListener("blur",hide);node.addEventListener("keydown",e=>{if(e.key==="Escape"){hide();return}if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();const direction=e.key==="ArrowRight"?1:-1;hits[(i+direction+hits.length)%hits.length]?.focus()}})})}
$$("[data-series]").forEach(b=>b.addEventListener("click",()=>{const s=b.dataset.series,other=s==="operations"?"transfer":"operations";if(state[s]&&!state[other]){toast("Keep at least one series visible");return}state[s]=!state[s];b.setAttribute("aria-pressed",String(state[s]));renderChart()}));
const dialog=$("#workspace-dialog");
function openDialog(title,content){closeAllDropdowns();$("#dialog-title").textContent=title;$("#dialog-content").innerHTML=content;mountIcons(dialog);if(!dialog.open)dialog.showModal()}
$("#close-dialog").addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()});
function createScenario(){openDialog("Create a New Scenario",'<p>Start a new automation scenario in this demonstration workspace.</p><form id="scenario-form"><label for="scenario-name">Scenario name</label><input id="scenario-name" placeholder="e.g. Customer onboarding" maxlength="70" autocomplete="off" required><label for="scenario-description">Description</label><input id="scenario-description" placeholder="What will this scenario do?" maxlength="160"><button class="wf-button primary" type="submit"><i data-icon="plus"></i> Create scenario</button></form>');
$("#scenario-form").addEventListener("submit",e=>{e.preventDefault();const name=$("#scenario-name").value.trim(),description=$("#scenario-description").value.trim();if(!name){$("#scenario-name").focus();return}state.scenarios.push({id:state.scenarios.length+1,name,description});dialog.close();toast("Scenario created in demo workspace")})}
function showScenarios(){openDialog("Your Scenarios",'<p>'+state.scenarios.length+' scenario(s) in this session.</p><div id="scenario-list"></div><button class="wf-button primary" id="new-scenario"><i data-icon="plus"></i> Create scenario</button>');const list=$("#scenario-list");if(!state.scenarios.length){const empty=document.createElement("p");empty.textContent="No scenarios created yet.";list.appendChild(empty)}state.scenarios.forEach(s=>{const row=document.createElement("div");row.className="wf-scenario-item";const content=document.createElement("div"),name=document.createElement("strong");name.textContent=s.name;content.appendChild(name);if(s.description){const desc=document.createElement("p");desc.textContent=s.description;content.appendChild(desc)}const status=document.createElement("span");status.textContent="Draft";row.append(content,status);list.appendChild(row)});$("#new-scenario").addEventListener("click",createScenario)}
$$('[data-action="create"]').forEach(b=>b.addEventListener("click",createScenario));
$$("[data-nav]").forEach(b=>b.addEventListener("click",()=>{const s=b.dataset.nav;if(s==="Scenarios"){showScenarios();return}if(s==="Overview"||s==="Organization"){$$("[data-nav]").forEach(o=>{const a=o===b;o.classList.toggle("active",a);if(a)o.setAttribute("aria-current","page");else o.removeAttribute("aria-current")});toast(s+" selected");return}openDialog(s,"<p>This module belongs to the workspace navigation. A backend integration is required to load live data.</p>")}));
const sectionDescriptions={Teams:"Manage team membership and permissions.",Users:"View users with workspace access.",Subscription:"Review workspace plans and limits.",Payment:"Manage billing information.","Installed Apps":"Review connected applications.",Variables:"Configure reusable workspace variables.","Scenario Properties":"Manage automation configuration."};
$$("#workspace-tabs button").forEach(b=>b.addEventListener("click",()=>{const n=b.textContent.trim();if(n==="Organization"){toast("Organization overview");return}openDialog(n,"<p>"+(sectionDescriptions[n]||"")+"</p><p>Module preview. Live workspace management is not connected in this demonstration.</p>")}));
const resourceDescriptions={Community:"Discover ideas and share automation workflows.",Academy:"Explore learning paths and automation fundamentals.","Help Center":"Find guidance and workspace documentation.","Partner Directory":"Explore professional automation support.",Blog:"Discover product articles and workflow ideas.","Use Cases":"Explore automation applications across industries.",Documentation:"Review workspace component documentation.","What's new":"Workflow Intelligence V4. Refined robot banner and consolidated interface.",Profile:"Demo workspace profile. No personal account is connected."};
$$("[data-resource]").forEach(b=>b.addEventListener("click",()=>{const title=b.dataset.resource;openDialog(title,"<p>"+(resourceDescriptions[title]||"")+"</p><p>Resource preview · Demo workspace.</p>")}));
function detailRow(label,value){return '<div class="wf-detail-row"><span>'+label+'</span><strong>'+value+'</strong></div>'}
$$("[data-detail]").forEach(b=>b.addEventListener("click",()=>{const d=getData(),o=b.dataset.detail==="operations",value=o?d.operations:d.transfer,max=o?1000:512,unit=o?"":" MB";openDialog(o?"Operations usage":"Data transfer usage",detailRow("Used",value+unit)+detailRow("Available",max-value+unit)+detailRow("Usage limit",max+unit)+detailRow("Utilization",Math.round(value/max*100)+"%")+"<p>All usage values are simulated.</p>")}));
function downloadCsv(rows,filename){const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n"),blob=new Blob([csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download=filename;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Report exported")}
$$("[data-export]").forEach(b=>b.addEventListener("click",()=>{const type=b.dataset.export,d=getData();downloadCsv([["Metric","Value"],["Source","Demo data"],["Year",state.year],["Range in days",state.range],["Metric name",type],["Usage",d[type]],["Limit",type==="operations"?1000:512]],"workflow-"+type+"-"+state.range+"d.csv")}));
$("#settings-button").addEventListener("click",()=>{openDialog("Workspace Settings",'<div class="wf-detail-row"><span>Appearance</span><button class="wf-setting-button" id="theme-switch">'+(state.theme==="light"?"Light mode":"Dark mode")+'</button></div>'+detailRow("Workspace","Demonstration")+detailRow("Dashboard version","002 / V4"));$("#theme-switch").addEventListener("click",e=>{state.theme=state.theme==="light"?"dark":"light";app.dataset.theme=state.theme;e.currentTarget.textContent=state.theme==="light"?"Light mode":"Dark mode"})});
$('[data-action="upgrade"]').addEventListener("click",()=>openDialog("Scale your automation","<p>Explore a larger workspace with increased usage capacity.</p>"+detailRow("Operations","10,000")+detailRow("Data transfer","5 GB")+detailRow("Additional workflows","Included")+"<p>Illustrative plan preview. No purchase or subscription will be created.</p>"));
let toastTimer;function toast(message){clearTimeout(toastTimer);$("#toast-text").textContent=message;$("#toast").hidden=false;toastTimer=setTimeout(()=>{$("#toast").hidden=true},2800)}
$("#refresh-chart").addEventListener("click",e=>{const b=e.currentTarget;b.classList.remove("refreshing");void b.offsetWidth;b.classList.add("refreshing");renderDashboard();toast("Demo statistics refreshed")});
function renderDashboard(){renderMetrics();renderChart()}
let resizeTimer;function handleResize(){clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{moveIndicator();renderChart()},120)}
window.addEventListener("resize",handleResize);if("ResizeObserver" in window){const observer=new ResizeObserver(moveIndicator);observer.observe(filterRoot)}
selectRange(7);
})();