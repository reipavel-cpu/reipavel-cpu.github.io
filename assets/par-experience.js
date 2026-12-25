/* PAR.VISUAL: progressive enhancement, no external dependencies. */
(function(){"use strict";
var root=document.documentElement;
var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll(".par-geo").forEach(function(map){
var out=map.querySelector(".par-geo-readout");
function show(pin){map.querySelectorAll(".par-geo-pin.is-active").forEach(function(p){p.classList.remove("is-active");});pin.classList.add("is-active");out.textContent=pin.dataset.city;}
map.querySelectorAll(".par-geo-pin").forEach(function(pin){pin.addEventListener("mouseenter",function(){show(pin);});pin.addEventListener("focus",function(){show(pin);});pin.addEventListener("click",function(){show(pin);});pin.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();show(pin);}});});});
if(reduce||!window.matchMedia||!window.matchMedia("(hover: hover) and (pointer: fine)").matches)return;
var x=0,y=0,target=null,pending=false;
function draw(){pending=false;root.style.setProperty("--par-pointer-x",(x/window.innerWidth*100).toFixed(1)+"%");root.style.setProperty("--par-pointer-y",(y/window.innerHeight*100).toFixed(1)+"%");root.style.setProperty("--par-phi-x",((x/window.innerWidth-.5)*16).toFixed(2)+"px");root.style.setProperty("--par-phi-y",((y/window.innerHeight-.5)*12).toFixed(2)+"px");if(target){var b=target.getBoundingClientRect();target.style.setProperty("--par-card-x",(x-b.left).toFixed(1)+"px");target.style.setProperty("--par-card-y",(y-b.top).toFixed(1)+"px");}}
document.addEventListener("pointermove",function(e){x=e.clientX;y=e.clientY;target=e.target.closest&&e.target.closest(".case,.system,.overview a,.nav a,.btn");if(!pending){pending=true;requestAnimationFrame(draw);}}, {passive:true});
})();
;(()=>{const el=document.querySelector('.par-globe');if(!el)return;
function start(){const tag=document.createElement('script');tag.src='/assets/par-globe.js?v=1';document.head.append(tag)}
if(!('IntersectionObserver' in window))return start();
const watch=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){watch.disconnect();start()}},{rootMargin:'500px'});watch.observe(el)})();
