import {useMemo,useState} from "react";
import {Building2,BookOpen,FlaskConical,Users,Utensils,Accessibility,ArrowRightLeft,Route,Volume2,Search,MapPin} from "lucide-react";
import campus from "./data/campus.json";

const categories=[
  {name:"Classrooms",desc:"Lecture rooms",icon:Building2},
  {name:"Labs",desc:"Practical spaces",icon:FlaskConical},
  {name:"Offices",desc:"Staff and admin",icon:Users},
  {name:"Library",desc:"Books and study",icon:BookOpen},
  {name:"Canteen",desc:"Food and refreshment",icon:Utensils},
  {name:"Restrooms",desc:"Campus facilities",icon:Accessibility}
];
const graph={
 "a-entrance":[["a101",2,false],["b-entrance",4,false],["library",3,false]],
 a101:[["a-entrance",2,false],["a102",1,false],["a201",2,true]],
 a102:[["a101",1,false],["a201",2,true]],
 a201:[["a102",2,true],["a202",1,false],["a301",2,true]],
 a202:[["a201",1,false]],a301:[["a201",2,true]],
 "b-entrance":[["a-entrance",4,false],["b101",2,false],["canteen",3,false]],
 b101:[["b-entrance",2,false],["b102",1,false],["b201",2,true]],
 b102:[["b101",1,false]],b201:[["b101",2,true],["b301",2,true]],
 b301:[["b201",2,true]],library:[["a-entrance",3,false],["canteen",2,false],["parking",3,false]],
 canteen:[["library",2,false],["b-entrance",3,false],["restroom",1,false]],
 restroom:[["canteen",1,false]],parking:[["library",3,false]]
};
function shortestPath(start,end,stepFree){
 const ids=Object.keys(graph),dist={},prev={},todo=new Set(ids);
 ids.forEach(id=>dist[id]=Infinity);dist[start]=0;
 while(todo.size){
  let u=null;for(const id of todo)if(u===null||dist[id]<dist[u])u=id;
  if(u===null||dist[u]===Infinity||u===end)break;
  todo.delete(u);
  for(const [v,w,stairs] of graph[u]||[]){
   if(stepFree&&stairs)continue;
   const alt=dist[u]+w;if(alt<dist[v]){dist[v]=alt;prev[v]=u;}
  }
 }
 if(dist[end]===Infinity)return null;
 const path=[];for(let u=end;u;u=prev[u])path.unshift(u);
 return {path,minutes:dist[end]};
}
const byId=id=>campus.locations.find(x=>x.id===id);
export default function CampusHub(){
 const [query,setQuery]=useState("");const [from,setFrom]=useState("a-entrance");const [to,setTo]=useState("a101");
 const [stepFree,setStepFree]=useState(false);const [route,setRoute]=useState(null);
 const [section,setSection]=useState("CSE-B");const [day,setDay]=useState("Monday");
 const results=useMemo(()=>{
  const q=query.trim().toLowerCase();if(!q)return [];
  return campus.locations.filter(x=>[x.name,x.building,x.floor,x.room,x.category,...(x.keywords||[])].join(" ").toLowerCase().includes(q)).slice(0,8);
 },[query]);
 const timetable=campus.timetable?.[section]?.[day]||[];
 function findRoute(){setRoute(shortestPath(from,to,stepFree));}
 function speak(){
  if(!route||!("speechSynthesis" in window))return;
  const names=route.path.map(id=>byId(id)?.name||id);
  const utterance=new SpeechSynthesisUtterance(`Walk from ${names.join(", then ")}. Estimated walking time ${route.minutes} minutes.`);
  window.speechSynthesis.cancel();window.speechSynthesis.speak(utterance);
 }
 function selectDestination(id){setTo(id);setQuery(byId(id)?.name||"");setRoute(null);document.getElementById("campus-route")?.scrollIntoView({behavior:"smooth",block:"center"});}
 return <section className="campus-hub" id="campus">
  <div className="campus-heading"><div><span className="section-kicker">CAMPUS GUIDE · STUDENT & VISITOR TOOLS</span><h2>Everything on campus, in one place.</h2><p>Find rooms, facilities and sample class schedules. Indoor directions use the included demo campus layout.</p></div><span className="campus-demo">SAMPLE CAMPUS DATA</span></div>
  <div className="campus-search-wrap">
   <div className="campus-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search classroom, lab, office or facility…"/><span>{results.length?`${results.length} results`:"15 places"}</span></div>
   {query.trim()&&<div className="campus-results">{results.length?results.map(place=><button key={place.id} onClick={()=>selectDestination(place.id)}><MapPin size={16}/><span><b>{place.name}</b><small>{place.building} · {place.floor} · {place.room}</small></span></button>):<p>No matching campus places. Try “library”, “lab” or “Block A”.</p>}</div>}
  </div>
  <div className="campus-categories">{categories.map(({name,desc,icon:Icon})=><button key={name} onClick={()=>setQuery(name)}><Icon size={20}/><b>{name}</b><small>{desc}</small></button>)}</div>
  <div className="campus-tools">
   <article className="campus-panel" id="campus-route"><div className="campus-panel-title"><div><span className="section-kicker">INDOOR WAYFINDING</span><h3>Get campus directions</h3></div><Route size={21}/></div>
    <label>FROM<select value={from} onChange={e=>{setFrom(e.target.value);setRoute(null)}}>{campus.locations.map(p=><option key={p.id} value={p.id}>{p.name} · {p.building}</option>)}</select></label>
    <button className="campus-swap" onClick={()=>{setFrom(to);setTo(from);setRoute(null)}}><ArrowRightLeft size={15}/> Swap locations</button>
    <label>TO<select value={to} onChange={e=>{setTo(e.target.value);setRoute(null)}}>{campus.locations.map(p=><option key={p.id} value={p.id}>{p.name} · {p.building}</option>)}</select></label>
    <label className="campus-check"><input type="checkbox" checked={stepFree} onChange={e=>{setStepFree(e.target.checked);setRoute(null)}}/> Prefer step-free route</label>
    <button className="campus-primary" onClick={findRoute}>Find indoor route <span>↗</span></button>
    {route&&<div className="campus-route-result">{route.path.length? <><b>About {route.minutes} min walk</b>{route.path.map((id,i)=><div className="campus-step" key={id}><span>{i+1}</span><p>{i===0?"Start at":"Continue to"} <strong>{byId(id)?.name||id}</strong><small>{byId(id)?.building} · {byId(id)?.floor}</small></p></div>)}<button className="campus-speak" onClick={speak}><Volume2 size={15}/> Read directions aloud</button></>:<p>No route is available for this selection and accessibility preference in the sample map.</p>}</div>}
   </article>
   <article className="campus-panel"><div className="campus-panel-title"><div><span className="section-kicker">YOUR DAY</span><h3>Sample student timetable</h3></div><BookOpen size={21}/></div>
    <div className="campus-select-row"><label>SECTION<select value={section} onChange={e=>setSection(e.target.value)}><option>CSE-B</option><option>CSE-A</option><option>ECE-A</option></select></label><label>DAY<select value={day} onChange={e=>setDay(e.target.value)}>{["Monday","Tuesday","Wednesday","Thursday","Friday"].map(d=><option key={d}>{d}</option>)}</select></label></div>
    <div className="campus-timetable">{timetable.length?timetable.map(([time,subject,room],i)=><div key={`${time}-${i}`}><small>{time}</small><b>{subject}</b><span>{room}</span></div>):<p>No sample timetable is available for this selection.</p>}</div>
    <p className="campus-note">Timetable entries are examples only. Replace them with your institution’s verified schedule.</p>
   </article>
  </div>
  <div className="campus-visitor"><div><span className="section-kicker">FOR VISITORS</span><h3>Campus essentials</h3><p>Quickly select a commonly requested facility.</p></div>{["Administration Office","Central Library","Campus Canteen","Main Restrooms","Visitor Parking"].map((name,i)=><button key={name} onClick={()=>selectDestination(["b301","library","canteen","restroom","parking"][i])}>{name}<span>↗</span></button>)}</div>
  <p className="campus-disclaimer">Indoor routes and timetable are illustrative demo data, not a surveyed campus map or official schedule. Confirm room locations and accessibility on site.</p>
 </section>;
}
