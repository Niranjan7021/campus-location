import {useEffect} from "react";
export default function GlowCursor(){useEffect(()=>{
  if(window.matchMedia("(pointer: coarse)").matches)return;
  const el=document.createElement("div");el.className="glow-cursor";document.body.appendChild(el);
  let raf;const move=e=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{el.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0)`;el.style.opacity="1";});};
  const click=e=>{const b=document.createElement("i");b.className="cursor-burst";b.style.left=e.clientX+"px";b.style.top=e.clientY+"px";document.body.appendChild(b);setTimeout(()=>b.remove(),650);};
  window.addEventListener("pointermove",move);window.addEventListener("click",click);
  return()=>{cancelAnimationFrame(raf);window.removeEventListener("pointermove",move);window.removeEventListener("click",click);el.remove();};
},[]);return null;}
