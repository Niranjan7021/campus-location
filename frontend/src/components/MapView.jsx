import {MapContainer,TileLayer,Marker,Popup,Polyline,Circle, useMap} from "react-leaflet";
import L from "leaflet";
import {useEffect} from "react";
const currentIcon=L.divIcon({className:"",html:'<div class="user-pin"><span></span></div>',iconSize:[24,24],iconAnchor:[12,12]});
const destinationIcon=L.divIcon({className:"",html:'<div class="destination-pin"></div>',iconSize:[22,30],iconAnchor:[11,28]});
function Recenter({point}){const map=useMap();useEffect(()=>{if(point)map.flyTo([point.lat,point.lng],Math.max(map.getZoom(),14),{duration:1});},[point,map]);return null;}
function FitRoute({location,destination,route}){const map=useMap();useEffect(()=>{
  if(route?.geometry?.length>1){const pts=route.geometry.map(([lng,lat])=>[lat,lng]);map.fitBounds(pts,{padding:[35,35],maxZoom:15});}
  else if(location&&destination){map.fitBounds([[location.lat,location.lng],[destination.lat,destination.lng]],{padding:[45,45],maxZoom:15});}
},[route,destination,map]);return null;}
export default function MapView({location,destination,route,onLocate}){
 const center=location?[location.lat,location.lng]:[20.5937,78.9629];
 const line=route?.geometry?.map(([lng,lat])=>[lat,lng])||[];
 return <div className="map-shell"><MapContainer center={center} zoom={location?14:5} scrollWheelZoom className="map">
  <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
  {location&&<><Marker position={[location.lat,location.lng]} icon={currentIcon}><Popup>Your current location</Popup></Marker><Circle center={[location.lat,location.lng]} radius={location.accuracy||25} pathOptions={{color:"#5f8bff",fillColor:"#5f8bff",fillOpacity:.09}}/><Recenter point={location}/></>}
  {destination&&<Marker position={[destination.lat,destination.lng]} icon={destinationIcon}><Popup>{destination.name}</Popup></Marker>}
  {line.length>1&&<Polyline positions={line} pathOptions={{color:"#38c9bb",weight:6,opacity:.9}}/>}
  <FitRoute location={location} destination={destination} route={route}/>
 </MapContainer><button className="map-locate" onClick={onLocate} title="Locate me">◎</button></div>
}
