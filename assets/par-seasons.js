/* PAR.SEASONS / local calendar; no cookies, no manual control. */
(function(){
"use strict";
var root=document.documentElement;
function seasonAt(d){var m=d.getMonth()+1,day=d.getDate();return m===12||(m===1&&day<=14)?"holiday":m<=2?"winter":m<=5?"spring":m<=8?"summer":"autumn";}
function apply(){var d=new Date(),season=seasonAt(d);root.dataset.season=season;var year=d.getFullYear()+(d.getMonth()===11?1:0);document.querySelectorAll(".par-greeting").forEach(function(el){el.textContent=root.lang==="en"?"Happy New Year "+year+"!":(d.getMonth()===11?"С наступающим Новым ":"С Новым ")+year+" годом!";});}
apply();document.addEventListener("DOMContentLoaded",apply);document.addEventListener("visibilitychange",function(){if(!document.hidden)apply();});setInterval(apply,60000);
if(typeof window.matchMedia!=="function"||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var pending=false;
function update(){pending=false;var y=window.scrollY||0;root.style.setProperty("--par-scroll-angle",(y*.09%360).toFixed(2)+"deg");root.style.setProperty("--par-scroll-glow",Math.min(.92,.5+(y%1000)/2400).toFixed(3));}
window.addEventListener("scroll",function(){if(!pending){pending=true;requestAnimationFrame(update);}}, {passive:true});update();
})();
