'use strict';
/* =====================================================================
   Utilidades
   ===================================================================== */
const $=(s,e=document)=>e.querySelector(s);
const $$=(s,e=document)=>[...e.querySelectorAll(s)];
const SVGNS='http://www.w3.org/2000/svg';
function sv(tag,attrs,pai){const e=document.createElementNS(SVGNS,tag);if(attrs)for(const k in attrs)e.setAttribute(k,attrs[k]);if(pai)pai.appendChild(e);return e;}
function el(tag,attrs,...filhos){const e=document.createElement(tag);if(attrs)for(const k in attrs){const v=attrs[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v);}for(const f of filhos){if(f==null)continue;e.appendChild(typeof f==='string'?document.createTextNode(f):f);}return e;}
const sorteia=a=>a[Math.floor(Math.random()*a.length)];
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const TAU=Math.PI*2;
const SERIF='"Palatino Linotype","Book Antiqua",Palatino,Georgia,serif';
const poucoMov=matchMedia('(prefers-reduced-motion: reduce)').matches;
let limpezas=[];
const Bus={h:{},on(t,f){(this.h[t]||(this.h[t]=[])).push(f);},emit(t,d){(this.h[t]||[]).forEach(f=>f(d));}};

