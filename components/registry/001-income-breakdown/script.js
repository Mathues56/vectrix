(()=>{"use strict";const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];const app=$("#financial-app");const money=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"});const state={range:30,incomePeriod:"monthly"};
const monthly=[680,1290,960,580,1120,970,660,1470,1110,750,1590,1250.55];
const rangeData={1:{deviation:-2.35,score:78,factor:.035,balance:26420.20,asset:339.82,candles:12,change:.82},7:{deviation:-6.42,score:75,factor:.24,balance:26180.40,asset:342.15,candles:24,change:1.24},15:{deviation:-12.18,score:73,factor:.51,balance:25980.15,asset:335.42,candles:36,change:1.82},30:{deviation:-20.75,score:72,factor:1,balance:25915.75,asset:337.17,candles:48,change:2.35}};
const currentData=()=>rangeData[state.range];
function getIncomeDataset(){const factor=currentData().factor;let values,labels;switch(state.incomePeriod){case"quarterly":values=[2930,2670,3240,3590.55];labels=["Q1","Q2","Q3","Q4"];break;case"yearly":values=[8650,9780,12430.55];labels=["2024","2025","2026"];break;default:values=monthly;labels=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]}return{values:values.map(v=>Math.round(v*factor*100)/100),labels}}
function renderBreakdown(){const dataset=getIncomeDataset(),totalCents=dataset.values.reduce((s,v)=>s+Math.round(v*100),0),dividends=Math.round(totalCents*(4185.25/12430.55)),capital=Math.round(totalCents*(6240.10/12430.55)),interest=totalCents-dividends-capital;
$("#dividends").textContent=money.format(dividends/100);$("#capital").textContent=money.format(capital/100);$("#interest").textContent=money.format(interest/100);
}
$("#preview-theme").onchange=e=>app.dataset.theme=e.target.value;
$("#sample-range").onchange=e=>{state.range=Number(e.target.value);renderBreakdown()};$("#sample-group").onchange=e=>{state.incomePeriod=e.target.value;renderBreakdown()};renderBreakdown();})();
