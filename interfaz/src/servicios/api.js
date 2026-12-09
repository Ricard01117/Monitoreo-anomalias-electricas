// Motor local: conserva los contratos de respuesta de la antigua API FastAPI.
export const CLAVE_DATOS = "monitoreo-electrico:v1";
const redondear = n => Math.round(n * 100) / 100;
const suma = (lista, campo) => lista.reduce((s, x) => s + x[campo], 0);
const media = (lista, campo) => lista.length ? suma(lista, campo) / lista.length : 0;
const recientes = (lista, campo) => [...lista].sort((a,b) => b[campo].localeCompare(a[campo]) || b.id - a.id);
const criticas = lista => lista.filter(a => a.gravedad === "CRITICO").length;
const pendientes = lista => lista.filter(a => a.estado === "pendiente").length;
const normales = (l,a) => l ? redondear(Math.max(0, (l-a)/l*100)) : 100;
const ciudades = [
    ["Puebla", "Puebla", 19.0414, -98.2063],
    ["Ciudad de México", "Ciudad de México", 19.4326, -99.1332],
    ["Guadalajara", "Jalisco", 20.6597, -103.3496],
    ["Monterrey", "Nuevo León", 25.6866, -100.3161],
    ["Mérida", "Yucatán", 20.9674, -89.5926],
    ["Tijuana", "Baja California", 32.5149, -117.0382],
];
export const CIUDADES = ciudades;
function aleatorio(semilla) {
    let n = semilla >>> 0;
    return () => { n = (Math.imul(n,1664525) + 1013904223) >>> 0; return n / 4294967296; };
}
function lecturaSintetica(id, random, anomala = false) {
    const consumo = redondear(anomala ? 900 + random()*700 : 420 + random()*60);
    return { medidor_id:id, simulado:true, consumo, voltaje:redondear(125+random()*4),
        corriente:redondear(consumo/127), frecuencia:redondear(59.8+random()*.4) };
}
function agregarLectura(db, datos, fecha = new Date().toISOString()) {
    const m = db.medidores.find(m => m.id === Number(datos.medidor_id));
    if (!m || !m.activo) throw new Error("El medidor no existe o está inactivo.");
    for (const campo of ["consumo","voltaje","corriente","frecuencia"]) {
        if (!Number.isFinite(datos[campo]) || datos[campo] < 0 ||
            (["voltaje","frecuencia"].includes(campo) && datos[campo] === 0))
            throw new Error("Lectura inválida: " + campo);
    }
    const historico = recientes(db.lecturas.filter(l => l.medidor_id === m.id),"fecha_hora").slice(0,20);
    const lectura = { ...datos, medidor_id:m.id, id:db.siguienteLectura++, fecha_hora:fecha };
    db.lecturas.push(lectura);
    if (historico.length >= 4) {
        const valores = historico.map(l=>l.consumo).sort((a,b)=>a-b);
        const mitad = Math.floor(valores.length/2);
        const referencia = valores.length % 2 ? valores[mitad] : (valores[mitad-1]+valores[mitad])/2;
        const pct = referencia ? Math.abs(lectura.consumo-referencia)/referencia*100 : 0;
        if (pct >= 20) db.anomalias.push({
            id:db.siguienteAnomalia++, lectura_id:lectura.id, medidor_id:m.id,
            tipo:"consumo_fuera_de_patron", gravedad:pct>=50?"CRITICO":"ADVERTENCIA",
            valor_actual:lectura.consumo, valor_referencia:redondear(referencia),
            porcentaje_desviacion:redondear(pct), estado:"pendiente", fecha_deteccion:fecha,
            descripcion:`El consumo registrado fue de ${lectura.consumo.toFixed(2)}, mientras que el valor habitual reciente es de ${referencia.toFixed(2)}.`
        });
    }
    return lectura;
}
function datosIniciales() {
    const db = {version:1, medidores:[], lecturas:[], anomalias:[], siguienteMedidor:1, siguienteLectura:1, siguienteAnomalia:1};
    const random = aleatorio(20261209);
    const ahora = Date.now();
    for (const [ciudad,estado,latitud,longitud] of ciudades) {
        const id = db.siguienteMedidor++;
        db.medidores.push({id, codigo:`MED-DEMO-${id}`, nombre:`Medidor de demostración ${id}`, ubicacion:ciudad, estado, municipio:ciudad, colonia:null, latitud,longitud,activo:true,simulado:true});
        for (let i=0;i<48;i++) agregarLectura(db, lecturaSintetica(id,random,i>=8 && i%11===0),new Date(ahora-(48-i)*300000+id*1000).toISOString());
    }
    return db;
}
function guardar(db) {
    try { localStorage.setItem(CLAVE_DATOS,JSON.stringify(db)); }
    catch { throw new Error("No se pudo guardar. Comprueba el almacenamiento disponible del navegador."); }
}
function cargar() {
    const raw = localStorage.getItem(CLAVE_DATOS);
    if (raw === null) { const db=datosIniciales(); guardar(db); return db; }
    let db;
    try { db=JSON.parse(raw); } catch { throw new Error("Los datos locales no son válidos."); }
    if (db.version!==1 || !["medidores","lecturas","anomalias"].every(k=>Array.isArray(db[k]))) throw new Error("Formato de datos locales incompatible.");
    return db;
}
function buscar(lista,id,tipo) {
    const item=lista.find(x=>x.id===Number(id));
    if (!item) throw new Error(tipo+" no encontrado.");
    return item;
}
function validarMedidor(db, datos, id) {
    const m = { ...datos };
    for (const [campo,max] of [["codigo",30],["nombre",100],["ubicacion",150],["estado",100],["municipio",100],["colonia",150]]) {
        const v=m[campo];
        if (campo==="codigo"||campo==="nombre") {
            if (typeof v!=="string" || !v.trim() || v.trim().length>max) throw new Error("Revisa "+campo+".");
            m[campo]=v.trim();
        } else {
            if (v!=null && (typeof v!=="string" || v.length>max)) throw new Error("Revisa "+campo+".");
            m[campo]=v||null;
        }
    }
    if(db.medidores.some(x=>x.id!==id && x.codigo.toLowerCase()===m.codigo.toLowerCase())) throw new Error("Ya existe un medidor con ese código.");
    for (const [campo,max] of [["latitud",90],["longitud",180]]) {
        if (m[campo]==null||m[campo]==="") m[campo]=null;
        else { m[campo]=Number(m[campo]); if(!Number.isFinite(m[campo])||Math.abs(m[campo])>max) throw new Error("Coordenada inválida: "+campo); }
    }
    if ((m.latitud===null)!==(m.longitud===null)) throw new Error("Indica ambas coordenadas o deja las dos vacías.");
    if (typeof m.activo!=="boolean") throw new Error("Estado inválido.");
    return m;
}
export async function obtenerSalud(){ cargar(); return {estado:"correcto",mensaje:"Almacenamiento local disponible"}; }
export async function obtenerMedidores(){return cargar().medidores;}
export async function crearMedidor(datos){
    const db=cargar(), m=validarMedidor(db,{activo:true,...datos},null);
    m.id=db.siguienteMedidor++; m.simulado=false; db.medidores.push(m); guardar(db); return m;
}
export async function actualizarMedidor(id,datos){
    const db=cargar(), anterior=buscar(db.medidores,id,"Medidor");
    const m=validarMedidor(db,{...anterior,...datos,id:anterior.id},anterior.id);
    db.medidores=db.medidores.map(x=>x.id===m.id?m:x); guardar(db); return m;
}
export async function eliminarMedidor(id){
    const db=cargar(), m=buscar(db.medidores,id,"Medidor");
    // Conserva la integridad referencial del esquema original.
    if(db.lecturas.some(l=>l.medidor_id===m.id)) throw new Error("El medidor tiene lecturas asociadas; desactívalo en lugar de eliminarlo.");
    db.medidores=db.medidores.filter(x=>x.id!==m.id);guardar(db);return {mensaje:"Medidor eliminado correctamente"};
}
export async function obtenerLecturas(){return recientes(cargar().lecturas,"fecha_hora");}
export async function obtenerLecturasMedidor(id){const db=cargar();buscar(db.medidores,id,"Medidor");return recientes(db.lecturas.filter(l=>l.medidor_id===Number(id)),"fecha_hora");}
export async function registrarLectura(datos){const db=cargar(),l=agregarLectura(db,datos);guardar(db);return l;}
export async function simularLecturas({cantidad=20,medidorId,probabilidad=.1}={}){
    if(!Number.isInteger(cantidad)||cantidad<1||cantidad>100||!Number.isFinite(probabilidad)||probabilidad<0||probabilidad>1) throw new Error("Simulación inválida.");
    const db=cargar(), m=buscar(db.medidores,medidorId,"Medidor");
    const antes=db.anomalias.length;
    if(db.lecturas.length+cantidad>10000) throw new Error("Límite local de 10,000 lecturas alcanzado.");
    for(let i=0;i<cantidad;i++) agregarLectura(db,lecturaSintetica(m.id,Math.random,Math.random()<probabilidad),new Date(Date.now()+i).toISOString());
    guardar(db);return {lecturas:cantidad,anomalias:db.anomalias.length-antes};
}
export async function obtenerAnomalias(){return recientes(cargar().anomalias,"fecha_deteccion");}
export async function cambiarEstadoAnomalia(id,estado){
    if(!["pendiente","revisada","cerrada"].includes(estado)) throw new Error("Estado inválido.");
    const db=cargar(), a=buscar(db.anomalias,id,"Anomalía");a.estado=estado;guardar(db);return a;
}
function resumen(ms,ls,as){
    return {medidores:{total:ms.length,activos:ms.filter(m=>m.activo).length},lecturas:{total:ls.length},
        anomalias:{total:as.length,criticas:criticas(as),pendientes:pendientes(as)},ultima_lectura:recientes(ls,"fecha_hora")[0]||null};
}
function analisis(ls,as){
    const valores=ls.map(l=>l.consumo);
    return {consumo:{promedio:redondear(media(ls,"consumo")),maximo:valores.length?Math.max(...valores):0,minimo:valores.length?Math.min(...valores):0},
        promedios:Object.fromEntries(["voltaje","corriente","frecuencia"].map(k=>[k,redondear(media(ls,k))])),
        lecturas:{total:ls.length,normales_porcentaje:normales(ls.length,as.length)},anomalias:{total:as.length}};
}
export async function obtenerResumenPanel(){const d=cargar();return resumen(d.medidores,d.lecturas,d.anomalias);}
export async function obtenerAnalisisGeneral(){const d=cargar();return analisis(d.lecturas,d.anomalias);}
export function distanciaKm(lat1,lon1,lat2,lon2){
    const r=n=>n*Math.PI/180;
    const v=Math.sin(r(lat2-lat1)/2)**2+Math.cos(r(lat1))*Math.cos(r(lat2))*Math.sin(r(lon2-lon1)/2)**2;
    return 6371*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,v))));
}
function panelZona(latitud,longitud,radio_km){
    if(![latitud,longitud,radio_km].every(Number.isFinite)||Math.abs(latitud)>90||Math.abs(longitud)>180||radio_km<=0||radio_km>50) throw new Error("Zona inválida.");
    const db=cargar();
    let medidores=db.medidores.filter(m=>m.activo&&m.latitud!==null&&m.longitud!==null&&distanciaKm(latitud,longitud,m.latitud,m.longitud)<=radio_km);
    let ls=db.lecturas.filter(l=>medidores.some(m=>m.id===l.medidor_id)),as=db.anomalias.filter(a=>medidores.some(m=>m.id===a.medidor_id));
    const sinteticos=!medidores.length;
    if(sinteticos){
        const rnd=aleatorio(Math.floor(Math.abs(latitud*100000)+Math.abs(longitud*100000)+radio_km*1000));
        const temporal={medidores:[],lecturas:[],anomalias:[],siguienteLectura:1,siguienteAnomalia:1};
        const cantidad=4+Math.floor(rnd()*5), ahora=Date.now();
        for(let i=0;i<cantidad;i++){
            const d=radio_km*(.1+rnd()*.75),ang=rnd()*2*Math.PI;
            const m={id:-(i+1),codigo:`MED-SIM-${i+1}`,nombre:`Medidor sintético ${i+1}`,activo:true,simulado:true,estado:null,municipio:null,colonia:`Zona simulada ${i+1}`,latitud:latitud+d/111*Math.cos(ang),longitud:longitud+d/(111*Math.max(.2,Math.cos(latitud*Math.PI/180)))*Math.sin(ang)};
            temporal.medidores.push(m);
            for(let j=0;j<80;j++) agregarLectura(temporal,lecturaSintetica(m.id,rnd,j>=8&&rnd()<.07),new Date(ahora-(80-j)*300000+i*1000).toISOString());
        }
        medidores=temporal.medidores;ls=temporal.lecturas;as=temporal.anomalias;
    }
    const ranking=medidores.map(m=>{
        const l=ls.filter(x=>x.medidor_id===m.id),a=as.filter(x=>x.medidor_id===m.id);
        return {...m,distancia_km:redondear(distanciaKm(latitud,longitud,m.latitud,m.longitud)),lecturas:l.length,consumo_promedio:redondear(media(l,"consumo")),consumo_total:redondear(suma(l,"consumo")),anomalias:a.length,anomalias_criticas:criticas(a),simulado:!!m.simulado||l.some(x=>x.simulado)};
    }).sort((a,b)=>b.consumo_promedio-a.consumo_promedio);
    const conCodigo=x=>({...x,codigo_medidor:medidores.find(m=>m.id===x.medidor_id)?.codigo});
    const datos_simulados=ranking.some(m=>m.simulado)||ls.some(l=>l.simulado);
    return {centro:{latitud,longitud},radio_km,datos_simulados,mensaje:datos_simulados?"Incluye datos sintéticos de demostración.":"Datos del almacenamiento local.",
        medidores_encontrados:medidores.length,lecturas:ls.length,anomalias:as.length,ranking,
        resumen:resumen(medidores,ls,as),analisis:analisis(ls,as),
        lecturas_recientes:recientes(ls,"fecha_hora").slice(0,20).map(conCodigo),anomalias_recientes:recientes(as,"fecha_deteccion").slice(0,5).map(conCodigo)};
}
export async function obtenerPanelZona(lat,lon,radio=5){return panelZona(lat,lon,radio);}
export async function obtenerRankingZona(lat,lon,radio=5){return panelZona(lat,lon,radio);}

export async function obtenerMedidor(id){return buscar(cargar().medidores,id,"Medidor");}
export async function obtenerLectura(id){return buscar(cargar().lecturas,id,"Lectura");}
export async function obtenerAnomalia(id){return buscar(cargar().anomalias,id,"Anomalía");}
export async function obtenerAnomaliasMedidor(id){return recientes(cargar().anomalias.filter(a=>a.medidor_id===Number(id)),"fecha_deteccion");}
export async function obtenerAnalisisMedidor(id){
    const db=cargar(), m=buscar(db.medidores,id,"Medidor");
    const ls=db.lecturas.filter(l=>l.medidor_id===m.id),as=db.anomalias.filter(a=>a.medidor_id===m.id);
    return {medidor:{id:m.id,codigo:m.codigo,nombre:m.nombre},lecturas:ls.length,consumo:analisis(ls,as).consumo,anomalias:as.length};
}
