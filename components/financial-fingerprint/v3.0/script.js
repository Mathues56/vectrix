"use strict";
const SVG_NS="http://www.w3.org/2000/svg";
const SCENARIOS={stable:{status:"Estável",metrics:[38.6,1.8,8.4,12,82]},growth:{status:"Crescimento",metrics:[46.2,2.4,24.8,8,91]},risk:{status:"Atenção",metrics:[12.4,.7,-14.2,38,46]}};
const SCENARIO_KEYS=["stable","growth","risk"];
const DIMENSIONS=[
{name:"Rentabilidade",short:"Margem",label:"Margem líquida",description:"Percentual da receita que permanece após todos os custos e despesas.",min:0,max:50,unit:"%",decimals:1},
{name:"Liquidez",short:"Liquidez",label:"Liquidez corrente",description:"Relação entre os ativos circulantes e as obrigações de curto prazo.",min:0,max:3,unit:"",decimals:1},
{name:"Crescimento",short:"Receita",label:"Variação da receita",description:"Variação percentual da receita em relação ao período anterior.",min:-30,max:30,unit:"%",decimals:1,signed:true},
{name:"Estabilidade",short:"Estabilidade",label:"Volatilidade da receita",description:"Intensidade das oscilações da receita. Menor volatilidade representa maior estabilidade visual.",min:0,max:50,unit:"%",decimals:0,inverse:true},
{name:"Eficiência",short:"Eficiência",label:"Eficiência operacional",description:"Indicador demonstrativo de aproveitamento dos recursos operacionais.",min:0,max:100,unit:"%",decimals:0}];
const MOTION={morphDuration:620,regionDelay:35,formationDelay:3};
const motionPreference=window.matchMedia("(prefers-reduced-motion: reduce)");
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const easeOut=p=>1-Math.pow(1-p,4);
const smoothstep=v=>v*v*(3-2*v);
const formatters=new Map();
function formatMetric(value,dimension){
 const decimals=dimension.decimals;
 if(!formatters.has(decimals))formatters.set(decimals,new Intl.NumberFormat("pt-BR",{minimumFractionDigits:decimals,maximumFractionDigits:decimals}));
 const displayValue=Math.abs(value)<.5*Math.pow(10,-decimals)?0:value;
 return (dimension.signed&&displayValue>0?"+":"")+formatters.get(decimals).format(displayValue)+dimension.unit;
}
function normalizeMetric(value,dimension){const n=clamp((value-dimension.min)/(dimension.max-dimension.min),0,1);return dimension.inverse?1-n:n;}
function validateScenarios(){
 DIMENSIONS.forEach(d=>{if(!Number.isFinite(d.min)||!Number.isFinite(d.max)||d.max<=d.min)throw new Error("Faixa inválida: "+d.name);});
 Object.values(SCENARIOS).forEach(d=>{if(d.metrics.length!==DIMENSIONS.length||!d.metrics.every(Number.isFinite))throw new Error("Cenário financeiro inválido.");});
}
validateScenarios();
function createSVGElement(tag,attributes={}){const el=document.createElementNS(SVG_NS,tag);Object.entries(attributes).forEach(([name,value])=>el.setAttribute(name,value));return el;}
function createFingerprint(container,layout){
 if(!container)return;
 const template=document.getElementById("fingerprintTemplate");
 if(!template)throw new Error("Template fingerprintTemplate não encontrado.");
 const fragment=template.content.cloneNode(true),root=fragment.querySelector(".fingerprint");
 root.dataset.layout=layout;root.dataset.scenario="stable";root.dataset.overview="true";container.appendChild(fragment);
 const $=selector=>root.querySelector(selector),$$=selector=>[...root.querySelectorAll(selector)];
 let scenario="stable",selectedDimension=-1,currentMetrics=[...SCENARIOS.stable.metrics],animationFrame=null;
 const bars=[],groups=[],metricElements=[],metricButtons=[],dimensionButtons=[];
 const barsPerDimension=layout==="desktop"?29:18,totalBars=barsPerDimension*DIMENSIONS.length;
 const width=420,centerY=76,padding=8,usableWidth=width-padding*2,spacing=usableWidth/totalBars;
 function calculateHeight(index,metrics){
  const t=(index+.5)/totalBars,position=t*DIMENSIONS.length-.5;
  const left=clamp(Math.floor(position),0,DIMENSIONS.length-1),right=Math.min(left+1,DIMENSIONS.length-1),local=clamp(position-left,0,1);
  const a=normalizeMetric(metrics[left],DIMENSIONS[left]),b=normalizeMetric(metrics[right],DIMENSIONS[right]);
  const strength=a+(b-a)*smoothstep(local),envelope=Math.pow(Math.sin(t*Math.PI),.65),texture=.72+.18*Math.sin(t*21)+.10*Math.cos(t*58);
  return clamp(4+strength*138*envelope*texture,4,145);
 }
 function renderSignature(){
  const svg=$("[data-fingerprint]");svg.replaceChildren();svg.setAttribute("viewBox","0 0 420 152");
  svg.appendChild(createSVGElement("line",{x1:padding,y1:centerY,x2:width-padding,y2:centerY,class:"signature-axis"}));
  DIMENSIONS.forEach((dimension,groupIndex)=>{
   const group=createSVGElement("g",{class:"signature-group","data-group":groupIndex});
   for(let local=0;local<barsPerDimension;local++){
    const index=groupIndex*barsPerDimension+local,height=calculateHeight(index,currentMetrics),pinWidth=spacing*.46;
    const bar=createSVGElement("rect",{x:padding+index*spacing+(spacing-pinWidth)/2,y:centerY-height/2,width:pinWidth,height,rx:pinWidth/2,class:"signature-bar"});
    if(!motionPreference.matches){bar.classList.add("entering");bar.style.setProperty("--delay",index*MOTION.formationDelay+"ms");bar.addEventListener("animationend",()=>bar.classList.remove("entering"),{once:true});}
    group.appendChild(bar);bars.push(bar);
   }
   group.appendChild(createSVGElement("rect",{x:padding+groupIndex*usableWidth/DIMENSIONS.length,y:0,width:usableWidth/DIMENSIONS.length,height:152,fill:"transparent","pointer-events":"all"}));
   group.addEventListener("click",()=>selectDimension(groupIndex));groups.push(group);svg.appendChild(group);
  });
 }
 function renderDimensions(){
  const navigation=$("[data-dimensions]");navigation.setAttribute("role","group");navigation.replaceChildren();
  const indicator=document.createElement("span");indicator.className="dimension-indicator";indicator.setAttribute("aria-hidden","true");navigation.appendChild(indicator);
  DIMENSIONS.forEach((dimension,index)=>{
   const button=document.createElement("button");button.type="button";button.className="dimension-button";button.dataset.dimension=index;button.textContent=dimension.short;button.setAttribute("aria-label",dimension.name);button.setAttribute("aria-pressed","false");button.addEventListener("click",()=>selectDimension(index));navigation.appendChild(button);dimensionButtons.push(button);
  });
 }
 function renderMetrics(){
  const container=$("[data-metrics]");container.replaceChildren();
  DIMENSIONS.forEach((dimension,index)=>{
   const metric=document.createElement("button");metric.type="button";metric.className="metric";metric.dataset.metric=index;metric.setAttribute("aria-pressed","false");
   const label=document.createElement("span");label.className="metric-label";label.textContent=dimension.label;
   const value=document.createElement("span");value.className="metric-value";value.textContent=formatMetric(currentMetrics[index],dimension);
   const progress=document.createElement("span");progress.className="metric-progress";progress.setAttribute("aria-hidden","true");progress.appendChild(document.createElement("span"));
   metric.append(label,value,progress);metric.addEventListener("click",()=>selectDimension(index));container.appendChild(metric);metricElements.push(value);metricButtons.push(metric);
  });
 }
 function renderOverviewButton(){
  const button=document.createElement("button");button.type="button";button.className="overview-button";button.textContent="Visão completa";button.setAttribute("aria-pressed","true");
  button.addEventListener("click",()=>{selectedDimension=-1;updateSelection();announce("Perfil financeiro completo.");});$(".visualization-header").appendChild(button);return button;
 }
 const overviewButton=renderOverviewButton();
 function updateGeometry(metrics){bars.forEach((bar,index)=>{const h=calculateHeight(index,metrics);bar.setAttribute("height",h.toFixed(3));bar.setAttribute("y",(centerY-h/2).toFixed(3));});}
 function updateMetricValues(metrics){metricElements.forEach((element,index)=>{const value=metrics[index],d=DIMENSIONS[index],formatted=formatMetric(value,d);if(element.textContent!==formatted)element.textContent=formatted;element.classList.toggle("negative",d.signed===true&&value<0);element.classList.toggle("positive",d.signed===true&&value>0);});}
 function updateProgress(metrics){metricButtons.forEach((metric,index)=>metric.style.setProperty("--metric-progress",normalizeMetric(metrics[index],DIMENSIONS[index])*100+"%"));}
 function morphTo(target){
  cancelAnimationFrame(animationFrame);const from=[...currentMetrics];
  if(motionPreference.matches){currentMetrics=[...target];updateGeometry(currentMetrics);updateMetricValues(currentMetrics);updateProgress(currentMetrics);return;}
  const start=performance.now(),totalDuration=MOTION.morphDuration+(DIMENSIONS.length-1)*MOTION.regionDelay;
  function frame(now){
   const elapsed=now-start;
   currentMetrics=target.map((value,index)=>from[index]+(value-from[index])*easeOut(clamp((elapsed-index*MOTION.regionDelay)/MOTION.morphDuration,0,1)));
   updateGeometry(currentMetrics);updateMetricValues(currentMetrics);
   if(elapsed<totalDuration)animationFrame=requestAnimationFrame(frame);else{currentMetrics=[...target];updateGeometry(currentMetrics);updateMetricValues(currentMetrics);animationFrame=null;}
  }
  updateProgress(target);animationFrame=requestAnimationFrame(frame);
 }
 function revealDetail(){if(motionPreference.matches)return;const detail=$(".dimension-detail");detail.classList.remove("reveal");void detail.offsetWidth;detail.classList.add("reveal");}
 function updateSelection(){
  const overview=selectedDimension===-1;root.dataset.overview=String(overview);overviewButton.setAttribute("aria-pressed",String(overview));
  groups.forEach((group,index)=>group.classList.toggle("active",!overview&&selectedDimension===index));
  dimensionButtons.forEach((button,index)=>{const active=!overview&&selectedDimension===index;button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));});
  metricButtons.forEach((metric,index)=>{const active=!overview&&selectedDimension===index;metric.classList.toggle("is-selected",active);metric.setAttribute("aria-pressed",String(active));});
  if(overview){$("[data-dimension-name]").textContent="Perfil financeiro completo";$("[data-dimension-description]").textContent="Selecione uma dimensão para investigar sua influência na assinatura.";$("[data-dimension-index]").textContent="05 dimensões";$(".dimension-indicator").style.opacity="0";}
  else{const d=DIMENSIONS[selectedDimension];$("[data-dimension-name]").textContent=d.name;$("[data-dimension-description]").textContent=d.description;$("[data-dimension-index]").textContent=String(selectedDimension+1).padStart(2,"0")+" / 05";const indicator=$(".dimension-indicator");indicator.style.opacity="1";indicator.style.transform="translateX("+selectedDimension*100+"%)";}
  revealDetail();
 }
 function selectDimension(index){if(index<0||index>=DIMENSIONS.length)return;selectedDimension=selectedDimension===index?-1:index;updateSelection();if(selectedDimension===-1){announce("Perfil financeiro completo.");return;}const d=DIMENSIONS[selectedDimension];announce(d.name+": "+formatMetric(SCENARIOS[scenario].metrics[selectedDimension],d));}
 function announce(message){$("[data-announcement]").textContent=message;}
 function animateStatus(){if(motionPreference.matches)return;const status=$(".status");status.classList.remove("changing");void status.offsetWidth;status.classList.add("changing");}
 function updateScenario(animate=true){
  const data=SCENARIOS[scenario];if(!data)return;root.dataset.scenario=scenario;$("[data-status]").textContent=data.status;
  $$("[data-scenario]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.scenario===scenario)));
  $(".scenario-indicator").style.transform="translateX("+SCENARIO_KEYS.indexOf(scenario)*100+"%)";
  if(animate){morphTo(data.metrics);animateStatus();}else{cancelAnimationFrame(animationFrame);currentMetrics=[...data.metrics];updateGeometry(currentMetrics);updateMetricValues(currentMetrics);updateProgress(currentMetrics);}
  announce("Cenário "+data.status+". "+DIMENSIONS.map((d,index)=>d.label+": "+formatMetric(data.metrics[index],d)).join(". "));
 }
 $$("[data-scenario]").forEach(button=>button.addEventListener("click",()=>{const next=button.dataset.scenario;if(!SCENARIOS[next]||next===scenario)return;scenario=next;updateScenario();}));
 function bindKeyboard(container,buttons){container.addEventListener("keydown",event=>{
  if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","Escape"].includes(event.key))return;
  const focused=buttons.indexOf(document.activeElement);if(focused===-1)return;event.preventDefault();
  if(event.key==="Escape"){selectedDimension=-1;updateSelection();overviewButton.focus();announce("Perfil financeiro completo.");return;}
  const length=buttons.length,direction=["ArrowRight","ArrowDown"].includes(event.key)?1:-1;
  const next=event.key==="Home"?0:event.key==="End"?length-1:(focused+direction+length)%length;buttons[next].focus();
 });}
 renderSignature();renderDimensions();renderMetrics();bindKeyboard($("[data-dimensions]"),dimensionButtons);bindKeyboard($("[data-metrics]"),metricButtons);updateSelection();updateScenario(false);
}
function initializeLab(){
 createFingerprint(document.getElementById("desktopPreview"),"desktop");createFingerprint(document.getElementById("mobilePreview"),"mobile");
 const themeToggle=document.getElementById("themeToggle");
 if(themeToggle)themeToggle.addEventListener("click",()=>{const root=document.documentElement,dark=root.dataset.theme!=="dark";root.dataset.theme=dark?"dark":"light";themeToggle.textContent=dark?"Modo claro":"Modo escuro";themeToggle.setAttribute("aria-pressed",String(dark));});
 document.querySelectorAll(".lab-header .caption").forEach(el=>{if(el.textContent.includes("UI-004"))el.textContent="UI-004 · V3.0";});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initializeLab,{once:true});else initializeLab();
