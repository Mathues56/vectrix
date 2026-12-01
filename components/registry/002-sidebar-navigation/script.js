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
function closeAllDropdowns(){}
const dialog=$("#workspace-dialog");
function openDialog(title,content){closeAllDropdowns();$("#dialog-title").textContent=title;$("#dialog-content").innerHTML=content;mountIcons(dialog);if(!dialog.open)dialog.showModal()}
$("#close-dialog").addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()});
function createScenario(){openDialog("Create a New Scenario",'<p>Start a new automation scenario in this demonstration workspace.</p><form id="scenario-form"><label for="scenario-name">Scenario name</label><input id="scenario-name" placeholder="e.g. Customer onboarding" maxlength="70" autocomplete="off" required><label for="scenario-description">Description</label><input id="scenario-description" placeholder="What will this scenario do?" maxlength="160"><button class="wf-button primary" type="submit"><i data-icon="plus"></i> Create scenario</button></form>');
$("#scenario-form").addEventListener("submit",e=>{e.preventDefault();const name=$("#scenario-name").value.trim(),description=$("#scenario-description").value.trim();if(!name){$("#scenario-name").focus();return}state.scenarios.push({id:state.scenarios.length+1,name,description});dialog.close();toast("Scenario created in demo workspace")})}
function showScenarios(){openDialog("Your Scenarios",'<p>'+state.scenarios.length+' scenario(s) in this session.</p><div id="scenario-list"></div><button class="wf-button primary" id="new-scenario"><i data-icon="plus"></i> Create scenario</button>');const list=$("#scenario-list");if(!state.scenarios.length){const empty=document.createElement("p");empty.textContent="No scenarios created yet.";list.appendChild(empty)}state.scenarios.forEach(s=>{const row=document.createElement("div");row.className="wf-scenario-item";const content=document.createElement("div"),name=document.createElement("strong");name.textContent=s.name;content.appendChild(name);if(s.description){const desc=document.createElement("p");desc.textContent=s.description;content.appendChild(desc)}const status=document.createElement("span");status.textContent="Draft";row.append(content,status);list.appendChild(row)});$("#new-scenario").addEventListener("click",createScenario)}
$$('[data-action="create"]').forEach(b=>b.addEventListener("click",createScenario));
$$("[data-nav]").forEach(b=>b.addEventListener("click",()=>{const s=b.dataset.nav;if(s==="Scenarios"){showScenarios();return}if(s==="Overview"||s==="Organization"){$$("[data-nav]").forEach(o=>{const a=o===b;o.classList.toggle("active",a);if(a)o.setAttribute("aria-current","page");else o.removeAttribute("aria-current")});toast(s+" selected");return}openDialog(s,"<p>This module belongs to the workspace navigation. A backend integration is required to load live data.</p>")}));
const resourceDescriptions={Community:"Discover ideas and share automation workflows.",Academy:"Explore learning paths and automation fundamentals.","Help Center":"Find guidance and workspace documentation.","Partner Directory":"Explore professional automation support.",Blog:"Discover product articles and workflow ideas.","Use Cases":"Explore automation applications across industries.",Documentation:"Review workspace component documentation.","What's new":"Workflow Intelligence V4. Refined robot banner and consolidated interface.",Profile:"Demo workspace profile. No personal account is connected."};
$$("[data-resource]").forEach(b=>b.addEventListener("click",()=>{const title=b.dataset.resource;openDialog(title,"<p>"+(resourceDescriptions[title]||"")+"</p><p>Resource preview · Demo workspace.</p>")}));
let toastTimer;function toast(message){clearTimeout(toastTimer);$("#toast-text").textContent=message;$("#toast").hidden=false;toastTimer=setTimeout(()=>{$("#toast").hidden=true},2800)}
$("#preview-theme").addEventListener("change",e=>{state.theme=e.target.value;app.dataset.theme=state.theme});
})();
