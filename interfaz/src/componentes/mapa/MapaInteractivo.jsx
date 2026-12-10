import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import MapaLocal from "./MapaLocal";
import { CIUDADES } from "../../servicios/api";
import "../../estilos/mapa-interactivo.css";

const MEXICO = [[14.4, -118.5], [32.75, -86.7]];
const limites = L.latLngBounds(MEXICO);
const urlTeselas = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const atribucion = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';

export default function MapaInteractivo(props) {
  const { punto, radioKm, ranking, seleccionar, seleccionarMedidor, medidorSeleccionado, cerrarMedidor, children } = props;
  const [local, setLocal] = useState(() => !navigator.onLine);
  const [fallo, setFallo] = useState("");
  const [lat, setLat] = useState(punto?.lat.toFixed(5) || "");
  const [lon, setLon] = useState(punto?.lng.toFixed(5) || "");
  const [error, setError] = useState("");
  const contenedor = useRef(null);
  const mapa = useRef(null);
  const capas = useRef(null);
  const acciones = useRef({ seleccionar, seleccionarMedidor });
  useEffect(() => { acciones.current = { seleccionar, seleccionarMedidor }; }, [seleccionar, seleccionarMedidor]);

  function elegir(latitud, longitud) {
    if (!Number.isFinite(latitud) || !Number.isFinite(longitud) || !limites.contains([latitud, longitud])) {
      setError("Selecciona coordenadas dentro de los límites de México.");
      return;
    }
    setError("");
    setLat(latitud.toFixed(5));
    setLon(longitud.toFixed(5));
    acciones.current.seleccionar(latitud, longitud);
  }
  const elegirRef = useRef(elegir);
  useEffect(() => { elegirRef.current = elegir; });

  useEffect(() => {
    if (local || !contenedor.current) return;
    const m = L.map(contenedor.current, {
      zoomControl: true, minZoom: 4, maxZoom: 19,
      maxBounds: [[8, -126], [39, -78]],
      maxBoundsViscosity: 0.8,
      scrollWheelZoom: false
    });
    mapa.current = m;
    m.fitBounds(MEXICO, {padding:[12,12]});
    L.control.scale({imperial:false}).addTo(m);
    const grupo = L.layerGroup().addTo(m);
    capas.current = grupo;

    let cargada = false;
    let errores = 0;
    let temporizador;
    const pasarLocal = mensaje => {
      setFallo(mensaje);
      setLocal(true);
    };
    const tiles = L.tileLayer(urlTeselas, {
      attribution: atribucion,
      maxZoom: 19,
      noWrap: true,
      updateWhenIdle: true,
      keepBuffer: 1
    });
    tiles.on("tileload", () => {
      cargada = true;
      clearTimeout(temporizador);
    });
    tiles.on("tileerror", () => {
      errores++;
      if (!cargada && errores >= 3) pasarLocal("No se pudo conectar con el mapa en línea. Se conserva el mapa local.");
    });
    tiles.addTo(m);
    temporizador = setTimeout(() => {
      if (!cargada) pasarLocal("El mapa en línea no respondió. Se conserva el mapa local.");
    }, 12000);
    const offline = () => pasarLocal("Sin conexión a internet. Se conserva el mapa local.");
    window.addEventListener("offline", offline);
    m.on("click", e => elegirRef.current(e.latlng.lat, e.latlng.lng));
    const observer = new ResizeObserver(() => m.invalidateSize({pan:false}));
    observer.observe(contenedor.current);
    return () => {
      clearTimeout(temporizador);
      window.removeEventListener("offline", offline);
      observer.disconnect();
      m.remove();
      mapa.current = null;
      capas.current = null;
    };
  }, [local]);

  useEffect(() => {
    if (!mapa.current || local || !punto) return;
    const bounds = L.latLng(punto.lat,punto.lng).toBounds(radioKm*2000);
    mapa.current.fitBounds(bounds, {padding:[40,40], maxZoom:17, animate:false});
    setLat(punto.lat.toFixed(5));
    setLon(punto.lng.toFixed(5));
  }, [local, punto, radioKm]);

  useEffect(() => {
    const grupo = capas.current;
    if (!grupo || local) return;
    grupo.clearLayers();
    if (punto) {
      L.circle([punto.lat,punto.lng], {radius:radioKm*1000,color:"#1687e8",weight:2,fillOpacity:.09,interactive:false}).addTo(grupo);
      L.circleMarker([punto.lat,punto.lng], {radius:7,color:"#fff",weight:2,fillColor:"#1687e8",fillOpacity:1,interactive:false}).addTo(grupo);
    }
    ranking.forEach((medidor,i) => {
      const coords = [medidor.latitud,medidor.longitud];
      if (!coords.every(Number.isFinite)) return;
      const icon = L.divIcon({
        className: "osm-medidor-icono",
        html: '<span class="'+(medidor.simulado?"osm-medidor-simulado":"osm-medidor-real")+'">'+(i+1)+'</span>',
        iconSize:[30,30], iconAnchor:[15,15]
      });
      const marker = L.marker(coords, {icon, title:medidor.codigo, alt:medidor.codigo, keyboard:true, bubblingMouseEvents:false, riseOnHover:true}).addTo(grupo);
      marker.on("click", () => acciones.current.seleccionarMedidor(medidor));
    });
  }, [local,punto,radioKm,ranking]);

  if (local) return <div className="mapa-osm">
    <div className="mapa-osm-barra">
      <small role="status">{fallo || "Mapa local activado. El análisis y los datos siguen disponibles."}</small>
      <button type="button" className="boton boton--secundario" onClick={()=>{setFallo("");setLocal(false);}}>Usar OpenStreetMap</button>
    </div>
    <MapaLocal key={punto ? `${punto.lat}:${punto.lng}:${radioKm}`:"mexico"} {...props}/>
  </div>;

  return <div className="mapa-osm">
    <div className="mapa-osm-barra">
      <select aria-label="Elegir ciudad" value="" onChange={e=>{if(e.target.value==="")return; const ciudad=CIUDADES[Number(e.target.value)]; if(ciudad)elegir(ciudad[2],ciudad[3]);}}>
        <option value="">Elegir ciudad…</option>
        {CIUDADES.map((c,i)=><option key={c[0]} value={i}>{c[0]}</option>)}
      </select>
      <form onSubmit={e=>{e.preventDefault();elegir(Number(lat),Number(lon));}}>
        <input aria-label="Latitud" placeholder="Latitud" type="number" min="14.4" max="32.75" step="any" required value={lat} onChange={e=>setLat(e.target.value)}/>
        <input aria-label="Longitud" placeholder="Longitud" type="number" min="-118.5" max="-86.7" step="any" required value={lon} onChange={e=>setLon(e.target.value)}/>
        <button className="boton boton--secundario" type="submit">Ir a zona</button>
      </form>
      <button type="button" className="boton boton--secundario" onClick={()=>mapa.current?.fitBounds(MEXICO,{padding:[12,12]})}>Ver México</button>
      <button type="button" className="boton boton--secundario" onClick={()=>{setFallo("");setLocal(true);}}>Mapa local</button>
      <small>OpenStreetMap · calles y ciudades</small>
    </div>
    {error && <p role="alert" className="mapa-osm-error">{error}</p>}
    <div ref={contenedor} className="mapa-osm-lienzo" aria-label="Mapa de México con OpenStreetMap"/>
    {medidorSeleccionado && <div className="mapa-osm-detalle">
      <button type="button" onClick={cerrarMedidor} aria-label="Cerrar detalle" className="boton boton--secundario">×</button>
      {children}
    </div>}
  </div>;
}
