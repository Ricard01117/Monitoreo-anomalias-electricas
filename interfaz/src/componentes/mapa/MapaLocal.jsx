import { useRef, useState } from "react";
import { CIUDADES } from "../../servicios/api";

// Natural Earth 1:50m (dominio público), extraído de world-atlas 2.0.2.
import contornos from "./mexico.json";
const inicial={lon:-102.4,lat:23.5,ancho:34};
export default function MapaLocal({punto,radioKm,ranking,seleccionar,seleccionarMedidor,medidorSeleccionado,cerrarMedidor,children}){
  const [vista,setVista]=useState(null);
  const [lat,setLat]=useState(punto?.lat.toFixed(5) || "");
  const [lon,setLon]=useState(punto?.lng.toFixed(5) || "");
  const svg=useRef(null);
  const base=punto?{lon:punto.lng,lat:punto.lat,ancho:Math.max(.025,radioKm/111*3.8/Math.max(.2,Math.cos(punto.lat*Math.PI/180)))}:inicial;
  const v=vista||base, alto=v.ancho*.63;
  const x=n=>(n-v.lon)/v.ancho*800+400;
  const y=n=>(v.lat-n)/alto*500+250;
  const zoom=f=>setVista({...v,ancho:Math.max(.025,Math.min(60,v.ancho*f))});
  function elegir(latitud,longitud){
    if(!Number.isFinite(latitud)||!Number.isFinite(longitud)||latitud<14.4||latitud>32.75||longitud< -118.5||longitud> -86.7)return;
    setLat(latitud.toFixed(5));setLon(longitud.toFixed(5));setVista(null);seleccionar(latitud,longitud);
  }
  function clic(e){
    const p=svg.current.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
    const c=p.matrixTransform(svg.current.getScreenCTM().inverse());
    elegir(v.lat-(c.y-250)/500*alto,v.lon+(c.x-400)/800*v.ancho);
  }
  return <div style={{position:"relative"}}>
    <div style={{display:"flex",flexWrap:"wrap",gap:8,padding:10,alignItems:"center"}}>
      <select aria-label="Elegir ciudad" value="" onChange={e=>{const c=CIUDADES[Number(e.target.value)];if(c)elegir(c[2],c[3]);}}>
        <option value="">Elegir ciudad…</option>{CIUDADES.map((c,i)=><option value={i} key={c[0]}>{c[0]}</option>)}
      </select>
      <form style={{display:"flex",flexWrap:"wrap",gap:6}} onSubmit={e=>{e.preventDefault();elegir(Number(lat),Number(lon));}}>
        <input aria-label="Latitud" placeholder="Latitud" type="number" min="14.4" max="32.75" step="any" required value={lat} onChange={e=>setLat(e.target.value)} style={{width:105}}/>
        <input aria-label="Longitud" placeholder="Longitud" type="number" min="-118.5" max="-86.7" step="any" required value={lon} onChange={e=>setLon(e.target.value)} style={{width:105}}/>
        <button className="boton boton--secundario" type="submit">Ir a zona</button>
      </form>
      <button type="button" aria-label="Acercar" onClick={()=>zoom(.5)}>＋</button>
      <button type="button" aria-label="Alejar" onClick={()=>zoom(2)}>−</button>
      <button type="button" className="boton boton--secundario" onClick={()=>setVista(inicial)}>Ver México</button>
      <small>Mapa geográfico local · sin calles ni geocodificación externa</small>
    </div>
    <svg ref={svg} viewBox="0 0 800 500" width="100%" style={{display:"block",height:500,background:"#dcecf4",cursor:"crosshair"}} onClick={clic} aria-label="Mapa geográfico de México">
      <defs><pattern id="cuadricula-local" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M 50 0 L 0 0 0 50" fill="none" stroke="#b4cbd2" strokeWidth=".7"/></pattern></defs>
      <rect width="800" height="500" fill="url(#cuadricula-local)"/>
      {contornos.map((c,i)=><polygon key={i} points={c.map(([a,b])=>x(a)+","+y(b)).join(" ")} fill="#d9e8d0" stroke="#71917c" strokeWidth="1.5"/>)}
      {v.ancho>5&&CIUDADES.map(c=><g key={c[0]} onClick={e=>{e.stopPropagation();elegir(c[2],c[3]);}} style={{cursor:"pointer"}}><circle cx={x(c[3])} cy={y(c[2])} r="5" fill="#315f82"/><text x={x(c[3])+7} y={y(c[2])-7} fontSize="12" fill="#193348">{c[0]}</text></g>)}
      {punto&&<g><ellipse cx={x(punto.lng)} cy={y(punto.lat)} rx={radioKm/111/Math.max(.2,Math.cos(punto.lat*Math.PI/180))/v.ancho*800} ry={radioKm/111/alto*500} fill="#147de91c" stroke="#147de9" strokeWidth="2" strokeDasharray="6 4"/><circle cx={x(punto.lng)} cy={y(punto.lat)} r="7" fill="#147de9" stroke="white" strokeWidth="2"/></g>}
      {ranking.map((m,i)=><g key={m.id} role="button" tabIndex="0" aria-label={m.codigo} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();seleccionarMedidor(m);}}} onClick={e=>{e.stopPropagation();seleccionarMedidor(m);}} style={{cursor:"pointer"}}><circle cx={x(m.longitud)} cy={y(m.latitud)} r="13" fill={m.simulado?"#b96b20":"#137b58"} stroke="white" strokeWidth="2"/><text x={x(m.longitud)} y={y(m.latitud)+4} textAnchor="middle" fontSize="12" fill="white" fontWeight="bold">{i+1}</text><title>{m.codigo}</title></g>)}
    </svg>
    {medidorSeleccionado&&<div style={{position:"absolute",bottom:12,right:12,background:"white",color:"#203040",padding:12,borderRadius:8,maxWidth:240,boxShadow:"0 2px 12px #0003"}}><button type="button" onClick={cerrarMedidor} aria-label="Cerrar detalle" style={{float:"right"}}>×</button>{children}</div>}
  </div>;
}
