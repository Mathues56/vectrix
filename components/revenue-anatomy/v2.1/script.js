const REVENUE = 48500;
const LAYERS = [
 {id:"gross",short:"Receita",name:"Receita bruta",value:48500,deductions:[]},
 {id:"media",short:"Mídia",name:"Após investimento em mídia",value:36100,deductions:[{name:"Meta Ads",value:8400},{name:"Google Ads",value:4000}]},
 {id:"operations",short:"Operação",name:"Após custos operacionais",value:24300,deductions:[{name:"Fornecedores",value:7800},{name:"Ferramentas",value:1200},{name:"Logística",value:2800}]},
 {id:"net",short:"Lucro",name:"Lucro líquido",value:18700,deductions:[{name:"Tributos",value:4200},{name:"Taxas de pagamento",value:1400}]}
];
const MONEY=new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
const PERCENT=new Intl.NumberFormat("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1});
const NUMBER=new Intl.NumberFormat("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
const motionPreference=window.matchMedia("(prefers-reduced-motion: reduce)");
function validateLayers(){
 let previous=REVENUE;
 if(!Number.isFinite(REVENUE)||REVENUE<=0)throw new Error("Receita inicial inválida.");
 LAYERS.forEach(layer=>{
  const total=layer.deductions.reduce((sum,item)=>sum+item.value,0);
  if(!Number.isFinite(layer.value)||layer.value<0||previous-total!==layer.value)throw new Error("Inconsistência financeira: "+layer.id);
  previous=layer.value;
 });
}
validateLayers();
function createRevenueAnatomy(container,layout){
 const fragment=document.getElementById("anatomyTemplate").content.cloneNode(true);
 const root=fragment.querySelector(".anatomy");
 root.dataset.layout=layout;container.appendChild(fragment);
 const $=selector=>root.querySelector(selector), $$=selector=>root.querySelectorAll(selector);
 let selected=3,priceFrame=null;
 $("[data-gross]").textContent=MONEY.format(REVENUE);
 function renderLayers(){
  $("[data-layers]").innerHTML=LAYERS.map((layer,index)=>
   '<button type="button" class="layer" data-layer="'+index+'" role="radio" aria-checked="false" tabindex="-1" style="--width:'+(layer.value/REVENUE*100)+'%;--delay:'+(index*65)+'ms"><span class="layer-heading"><span class="layer-name"><span class="layer-number">'+String(index+1).padStart(2,"0")+'</span>'+layer.name+'</span><span class="layer-amount">'+MONEY.format(layer.value)+'</span></span><span class="layer-track" aria-hidden="true"><span class="layer-fill"></span><span class="precision-guide"></span><span class="precision-pin"></span></span></button>'
  ).join("");
  $$("[data-layer]").forEach(button=>button.addEventListener("click",()=>select(Number(button.dataset.layer))));
 }
 function renderNavigation(){
  $("[data-navigation]").innerHTML='<span class="nav-indicator" aria-hidden="true"></span>'+LAYERS.map((layer,index)=>'<button type="button" class="nav-item" data-nav="'+index+'" aria-pressed="false">'+layer.short+'</button>').join("");
  $$("[data-nav]").forEach(button=>button.addEventListener("click",()=>select(Number(button.dataset.nav))));
 }
 function rollPrice(value){
  const element=$("[data-price]");
  const chars=("R$ "+NUMBER.format(value)).split("");
  const structure=chars.map(char=>/\d/.test(char)?"d":char).join("");
  const digits=chars.filter(char=>/\d/.test(char));
  cancelAnimationFrame(priceFrame);
  const rebuilt=element.dataset.structure!==structure;
  if(rebuilt){
   element.innerHTML=chars.map(char=>!(/\d/.test(char))?'<span class="price-static">'+(char===" "?"&nbsp;":char)+'</span>':'<span class="digit"><span class="digit-track">'+Array.from({length:10},(_,digit)=>'<span>'+digit+'</span>').join("")+'</span></span>').join("");
   element.dataset.structure=structure;
  }
  priceFrame=requestAnimationFrame(()=>{
   element.querySelectorAll(".digit-track").forEach((track,index)=>{
    track.style.transitionDelay=motionPreference.matches?"0ms":index*18+"ms";
    if(rebuilt||motionPreference.matches)track.style.transition="none";
    else track.style.removeProperty("transition");
    track.style.transform="translateY("+(-Number(digits[index])*10)+"%)";
    if(rebuilt){track.getBoundingClientRect();track.style.removeProperty("transition");}
   });
  });
 }
 function renderEvidence(layer){
  const deductions=layer.deductions,total=deductions.reduce((sum,item)=>sum+item.value,0);
  const entries=deductions.length?deductions:[{name:"Receitas registradas",value:REVENUE}];
  $("[data-evidence-title]").textContent=deductions.length?"Composição das despesas":"Composição da receita";
  $("[data-count]").textContent=entries.length+" "+(entries.length===1?"registro":"registros");
  $("[data-evidence]").innerHTML=entries.map((item,index)=>
   '<div class="evidence-row" style="--share:'+(item.value/(total||REVENUE)*100)+'%;--delay:'+(index*45)+'ms"><div class="evidence-content"><span>'+item.name+'</span><span>'+(deductions.length?"− ":"")+MONEY.format(item.value)+'</span></div><div class="evidence-track" aria-hidden="true"><span></span></div></div>'
  ).join("");
 }
 function reconcile(layer){
  const previous=selected===0?REVENUE:LAYERS[selected-1].value;
  const deductions=layer.deductions.reduce((sum,item)=>sum+item.value,0);
  $("[data-base-label]").textContent=selected===0?"Receita inicial":"Saldo da etapa anterior";
  $("[data-base]").textContent=MONEY.format(previous);
  $("[data-deduction]").textContent=deductions?"− "+MONEY.format(deductions):MONEY.format(0);
  $("[data-result]").textContent=MONEY.format(layer.value);
 }
 function update(){
  const layer=LAYERS[selected],percentage=layer.value/REVENUE*100;
  $$("[data-layer]").forEach(button=>{
   const active=Number(button.dataset.layer)===selected;
   button.classList.toggle("active",active);button.setAttribute("aria-checked",String(active));button.tabIndex=active?0:-1;
  });
  $$("[data-nav]").forEach(button=>button.setAttribute("aria-pressed",String(Number(button.dataset.nav)===selected)));
  $(".nav-indicator").style.transform="translateX("+selected*100+"%)";
  $("[data-index]").textContent=String(selected+1).padStart(2,"0")+" / 04";
  $("[data-label]").textContent=layer.name;
  $("[data-retention]").textContent=PERCENT.format(percentage)+"%";
  $("[data-retention-fill]").style.width=percentage+"%";
  $("[data-announcement]").textContent=layer.name+": "+MONEY.format(layer.value);
  rollPrice(layer.value);renderEvidence(layer);reconcile(layer);
 }
 function select(index){if(index<0||index>=LAYERS.length||selected===index)return;selected=index;update();}
 $("[data-layers]").addEventListener("keydown",event=>{
  if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
  event.preventDefault();
  const direction=["ArrowDown","ArrowRight"].includes(event.key)?1:-1;
  const next=event.key==="Home"?0:event.key==="End"?LAYERS.length-1:(selected+direction+LAYERS.length)%LAYERS.length;
  select(next);$('[data-layer="'+selected+'"]').focus();
 });
 renderLayers();renderNavigation();update();
}
createRevenueAnatomy(document.getElementById("desktopPreview"),"desktop");
createRevenueAnatomy(document.getElementById("mobilePreview"),"mobile");
const themeToggle=document.getElementById("themeToggle");
themeToggle.addEventListener("click",()=>{
 const root=document.documentElement,dark=root.dataset.theme!=="dark";
 root.dataset.theme=dark?"dark":"light";
 themeToggle.textContent=dark?"Modo claro":"Modo escuro";
});
