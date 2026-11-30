const PLANS = [
  {id:"starter",name:"Starter",description:"Para começar",monthly:79,annual:756,integrations:2,reports:5},
  {id:"growth",name:"Growth",description:"Para crescer",monthly:169,annual:1620,integrations:5,reports:30},
  {id:"pro",name:"Pro",description:"Para operações avançadas",monthly:349,annual:3348,integrations:12,reports:100}
];
const money = value => new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",minimumFractionDigits:0,maximumFractionDigits:2}).format(value);
const formatNumber = value => new Intl.NumberFormat("pt-BR",{maximumFractionDigits:2}).format(value);

function createPricingComponent(container, layout) {
  const fragment = document.getElementById("pricingTemplate").content.cloneNode(true);
  const root = fragment.querySelector(".pricing");
  root.dataset.layout = layout;
  container.appendChild(fragment);
  let selected = "growth", billing = "yearly", timer = null, priceFrame = null, lastFeatures = null;
  const $ = selector => root.querySelector(selector);
  const $$ = selector => root.querySelectorAll(selector);
  const priceOf = plan => billing === "yearly" ? plan.annual / 12 : plan.monthly;

  function renderPlans() {
    $(".plans").insertAdjacentHTML("beforeend", PLANS.map(plan =>
      '<button type="button" class="plan" data-plan="'+plan.id+'" role="radio" aria-checked="false" tabindex="-1"><span class="plan-info"><span class="plan-name">'+plan.name+'</span><span class="plan-description">'+plan.description+'</span></span><span class="plan-price"><span>R$</span><span data-price="'+plan.id+'"></span><small>/mês</small></span><span class="radio" aria-hidden="true"></span></button>'
    ).join(""));
    $$("[data-plan]").forEach(button => button.addEventListener("click", () => {
      if (selected === button.dataset.plan) return;
      selected = button.dataset.plan;
      update();
    }));
  }

  function rollPrice(value) {
    const element = $("[data-main-price]");
    const characters = formatNumber(value).split("");
    const digits = characters.filter(char => /\d/.test(char));
    const structure = characters.map(char => /\d/.test(char) ? "d" : char).join("");
    cancelAnimationFrame(priceFrame);
    element.setAttribute("aria-label",formatNumber(value));
    if (element.dataset.structure !== structure) {
      element.innerHTML = characters.map(char => {
        if (!/\d/.test(char)) return '<span aria-hidden="true">'+char+'</span>';
        return '<span class="digit" aria-hidden="true"><span class="digit-track">'+Array.from({length:10},(_,i)=>'<span>'+i+'</span>').join("")+'</span></span>';
      }).join("");
      element.dataset.structure = structure;
    }
    priceFrame = requestAnimationFrame(() => {
      element.querySelectorAll(".digit-track").forEach((track,index)=>{
        track.style.transitionDelay = index*25+"ms";
        track.style.transform = "translateY("+(-Number(digits[index])*10)+"%)";
      });
    });
  }

  function moveSelection() {
    const active = $(".plan.active"), indicator = $(".selection");
    if (!active || !indicator) return;
    indicator.style.height = active.offsetHeight+"px";
    indicator.style.transform = "translateY("+active.offsetTop+"px)";
    indicator.classList.add("ready");
  }

  function updateFeatures(plan) {
    if (lastFeatures === plan.id) return;
    lastFeatures = plan.id;
    const features = [{label:"Integrações",value:plan.integrations},{label:"Relatórios",value:plan.reports}];
    $("[data-features]").innerHTML = features.map((feature,index)=>
      '<div class="feature" style="animation-delay:'+(index*50)+'ms"><span class="feature-label">'+feature.label+'</span><span class="feature-value">'+feature.value+'</span></div>'
    ).join("");
  }

  function resetButton(plan) {
    clearTimeout(timer);
    const button = $("[data-continue]");
    button.disabled = false;
    button.classList.remove("loading");
    button.removeAttribute("aria-busy");
    button.textContent = "Continuar com "+plan.name;
    $("[data-status]").textContent = "Ambiente de demonstração";
  }

  function update() {
    const plan = PLANS.find(item=>item.id===selected);
    $$("[data-plan]").forEach(button=>{
      const active = button.dataset.plan===selected;
      button.classList.toggle("active",active);
      button.setAttribute("aria-checked",String(active));
      button.tabIndex = active ? 0 : -1;
    });
    $$("[data-billing]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.billing===billing)));
    $(".billing").classList.toggle("monthly",billing==="monthly");
    PLANS.forEach(item=>$('[data-price="'+item.id+'"]').textContent=formatNumber(priceOf(item)));
    $("[data-selected-name]").textContent="Plano "+plan.name;
    $("[data-saving]").textContent=billing==="yearly"?"Economize "+money(plan.monthly*12-plan.annual):"";
    $("[data-billing-info]").textContent=billing==="yearly"?money(plan.annual)+" cobrados anualmente":money(plan.monthly)+" cobrados mensalmente";
    rollPrice(priceOf(plan));
    updateFeatures(plan);
    resetButton(plan);
    requestAnimationFrame(moveSelection);
  }

  $$("[data-billing]").forEach(button=>button.addEventListener("click",()=>{
    if(billing===button.dataset.billing)return;
    billing=button.dataset.billing;
    update();
  }));
  $(".plans").addEventListener("keydown",event=>{
    if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
    event.preventDefault();
    const current=PLANS.findIndex(plan=>plan.id===selected);
    const direction=["ArrowRight","ArrowDown"].includes(event.key)?1:-1;
    const next=event.key==="Home"?0:event.key==="End"?PLANS.length-1:(current+direction+PLANS.length)%PLANS.length;
    selected=PLANS[next].id;
    update();
    $('[data-plan="'+selected+'"]').focus();
  });
  $("[data-continue]").addEventListener("click",()=>{
    const button=$("[data-continue]");
    if(button.disabled)return;
    const plan=PLANS.find(item=>item.id===selected);
    button.disabled=true;
    button.setAttribute("aria-busy","true");
    button.classList.add("loading");
    button.textContent="Processando...";
    timer=setTimeout(()=>{
      button.classList.remove("loading");
      button.removeAttribute("aria-busy");
      button.textContent="Plano selecionado";
      $("[data-status]").textContent=plan.name+" selecionado. Nenhuma cobrança realizada.";
    },750);
  });
  const observer=new ResizeObserver(()=>requestAnimationFrame(moveSelection));
  observer.observe($(".plans"));
  renderPlans();
  update();
  if(document.fonts)document.fonts.ready.then(moveSelection);
}
createPricingComponent(document.getElementById("desktopPreview"),"desktop");
createPricingComponent(document.getElementById("mobilePreview"),"mobile");
const themeToggle=document.getElementById("themeToggle");
themeToggle.addEventListener("click",()=>{
  const root=document.documentElement;
  const dark=root.dataset.theme!=="dark";
  root.dataset.theme=dark?"dark":"light";
  themeToggle.textContent=dark?"Modo claro":"Modo escuro";
});
