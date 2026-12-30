import {useEffect,useRef} from "react";
export default function WarpText({text}){const ref=useRef(null);useEffect(()=>{const el=ref.current;if(!el)return;const move=e=>{const r=el.getBoundingClientRect();el.style.setProperty("--px",`${(e.clientX-r.left)/r.width*100}%`);el.style.setProperty("--py",`${(e.clientY-r.top)/r.height*100}%`);};el.addEventListener("pointermove",move);return()=>el.removeEventListener("pointermove",move);},[]);
return <h1 ref={ref} className="warp-title">{text}</h1>}
