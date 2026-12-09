import {
    useEffect,
    useMemo,
    useState
} from "react";

import AyudaVoz
    from "../componentes/estructura/AyudaVoz";

import TarjetaMetrica
    from "../componentes/panel/TarjetaMetrica";

import {
    crearMedidor, actualizarMedidor, eliminarMedidor,
    obtenerMedidores
} from "../servicios/api";


function Medidores() {
    const [error,setError]=useState("");
    const [editando,setEditando]=useState(null);
    const [guardando,setGuardando]=useState(false);
    const vacio={codigo:"",nombre:"",ubicacion:"",latitud:"",longitud:"",activo:true};
    function editar(m){setError("");setEditando(m.id);setFormulario({...m,ubicacion:m.ubicacion||"",latitud:m.latitud??"",longitud:m.longitud??""});setMostrarFormulario(true);}
    async function borrar(m){
        if(!window.confirm("¿Eliminar el medidor "+m.codigo+"?"))return;
        try{setError("");await eliminarMedidor(m.id);await cargar();}
        catch(e){setError(e.message);}
    }


    const [
        medidores,
        setMedidores
    ] = useState([]);

    const [
        cargando,
        setCargando
    ] = useState(true);

    const [
        actualizando,
        setActualizando
    ] = useState(false);

    const [
        mostrarFormulario,
        setMostrarFormulario
    ] = useState(false);

    const [
        formulario,
        setFormulario
    ] = useState({
        codigo: "",
        nombre: "",
        ubicacion: "",
        activo: true
    });


    useEffect(() => {

        cargar();

    }, []);


    async function cargar(
        esActualizacion = false
    ) {

        try {

            if (
                esActualizacion
            ) {
                setActualizando(true);
            }


            setMedidores(
                await obtenerMedidores()
            );

        } catch(e) { setError(e.message); } finally {

            setCargando(false);
            setActualizando(false);

        }
    }


    function cambiarCampo(
        evento
    ) {

        const {
            name,
            value
        } = evento.target;


        setFormulario(
            (actual) => ({
                ...actual,
                [name]: value
            })
        );
    }


    async function guardar(
        evento
    ) {

        evento.preventDefault();


        setGuardando(true);setError("");
        try {
            if(editando===null) await crearMedidor(formulario);
            else await actualizarMedidor(editando,formulario);
            setFormulario(vacio);setEditando(null);setMostrarFormulario(false);
            await cargar();
        } catch(e){setError(e.message);}
        finally{setGuardando(false);}
    }

    const estadisticas =
        useMemo(
            () => {

                const activos =
                    medidores.filter(
                        (medidor) =>
                            medidor.activo
                    ).length;


                const conUbicacion =
                    medidores.filter(
                        (medidor) =>
                            Boolean(
                                medidor.ubicacion
                            )
                    ).length;


                return {
                    total:
                        medidores.length,

                    activos,

                    inactivos:
                        medidores.length
                        - activos,

                    conUbicacion
                };

            },
            [medidores]
        );


    return (
        <div>

            <section className="titulo-pagina">

                <div>

                    <h1>
                        Medidores
                    </h1>

                    <p>
                        Dispositivos disponibles para monitoreo
                    </p>

                </div>


                <div className="cabecera-pagina-acciones">

                    <AyudaVoz
                        titulo="Administración de medidores"

                        descripcion="Esta pantalla muestra los dispositivos registrados que proporcionan las lecturas eléctricas del sistema."

                        puntos={[
                            "Activo indica que el medidor participa en el monitoreo.",
                            "Ubicación permite identificar la zona asociada al dispositivo.",
                            "Nuevo medidor permite registrar otro dispositivo.",
                            "Los medidores registrados son utilizados para relacionar las lecturas y anomalías."
                        ]}
                    />


                    <button
                        className="
                            boton
                            boton--secundario
                        "

                        type="button"

                        disabled={
                            actualizando
                        }

                        onClick={() =>
                            cargar(true)
                        }
                    >

                        {
                            actualizando
                                ? "Actualizando..."
                                : "Actualizar"
                        }

                    </button>


                    <button
                        className="boton"

                        type="button"

                        onClick={() =>
                            {setMostrarFormulario(!mostrarFormulario);setEditando(null);setFormulario(vacio);setError("");}
                        }
                    >

                        {
                            mostrarFormulario
                                ? "Cancelar"
                                : "+ Nuevo medidor"
                        }

                    </button>

                </div>

            </section>


            <section className="metricas">

                <TarjetaMetrica
                    titulo="Medidores"
                    valor={
                        estadisticas.total
                    }
                    descripcion="Registrados"
                />


                <TarjetaMetrica
                    titulo="Activos"
                    valor={
                        estadisticas.activos
                    }
                    descripcion="En monitoreo"
                />


                <TarjetaMetrica
                    titulo="Inactivos"
                    valor={
                        estadisticas.inactivos
                    }
                    descripcion="Fuera de monitoreo"
                />


                <TarjetaMetrica
                    titulo="Con ubicación"
                    valor={
                        estadisticas.conUbicacion
                    }
                    descripcion="Zona identificada"
                />

            </section>


            {error&&<p role="alert" className="estado-pagina estado-pagina--error">{error}</p>}
            {mostrarFormulario && (

                <article className="bloque">

                    <div className="bloque__titulo">

                        <div>

                            <h3>
                                {editando===null?"Registrar medidor":"Editar medidor"}
                            </h3>

                            <p>
                                Agrega un nuevo dispositivo al sistema
                            </p>

                        </div>

                    </div>


                    <form
                        className="formulario"
                        onSubmit={guardar}
                    >

                        <div>

                            <label>
                                Código
                            </label>

                            <input
                                name="codigo"

                                value={
                                    formulario.codigo
                                }

                                onChange={
                                    cambiarCampo
                                }

                                placeholder="MED-007"

                                required
                            />

                        </div>


                        <div>

                            <label>
                                Nombre
                            </label>

                            <input
                                name="nombre"

                                value={
                                    formulario.nombre
                                }

                                onChange={
                                    cambiarCampo
                                }

                                placeholder="Medidor principal"

                                required
                            />

                        </div>


                        <div>

                            <label>
                                Ubicación
                            </label>

                            <input
                                name="ubicacion"

                                value={
                                    formulario.ubicacion
                                }

                                onChange={
                                    cambiarCampo
                                }

                                placeholder="Zona Puebla"
                            />

                        </div>


                        <div><label>Latitud (opcional)</label><input name="latitud" type="number" min="-90" max="90" step="any" value={formulario.latitud??""} onChange={cambiarCampo}/></div>
                        <div><label>Longitud (opcional)</label><input name="longitud" type="number" min="-180" max="180" step="any" value={formulario.longitud??""} onChange={cambiarCampo}/></div>
                        <div><label><input type="checkbox" checked={formulario.activo} onChange={e=>setFormulario(f=>({...f,activo:e.target.checked}))}/> Activo</label></div>
                        <button
                            className="boton"
                            type="submit" disabled={guardando}
                        >
                            Guardar medidor
                        </button>

                    </form>

                </article>

            )}


            <article className="bloque">

                <div className="bloque__titulo">

                    <div>

                        <h3>
                            Dispositivos registrados
                        </h3>

                        <p>
                            Estado actual de los medidores
                        </p>

                    </div>

                </div>


                {cargando ? (

                    <div className="sin-datos">
                        Cargando...
                    </div>

                ) : (

                    <div className="tabla-contenedor">

                        <table className="tabla">

                            <thead>

                                <tr>
                                    <th>Código</th>
                                    <th>Nombre</th>
                                    <th>Ubicación</th>
                                    <th>Estado</th><th>Acciones</th>
                                </tr>

                            </thead>


                            <tbody>

                                {medidores.map(
                                    (medidor) => (

                                        <tr
                                            key={
                                                medidor.id
                                            }
                                        >

                                            <td>

                                                <strong>
                                                    {
                                                        medidor.codigo
                                                    }
                                                </strong>

                                            </td>


                                            <td>
                                                {
                                                    medidor.nombre
                                                }
                                            </td>


                                            <td>
                                                {
                                                    medidor.ubicacion
                                                    ||
                                                    "Sin ubicación"
                                                }
                                            </td>


                                            <td>

                                                <span
                                                    className={
                                                        medidor.activo
                                                            ? "insignia insignia--normal"
                                                            : "insignia"
                                                    }
                                                >

                                                    {
                                                        medidor.activo
                                                            ? "● ACTIVO"
                                                            : "INACTIVO"
                                                    }

                                                </span>

                                            </td>

                                            <td><button className="boton boton--secundario" onClick={()=>editar(medidor)}>Editar</button>{" "}<button className="boton boton--secundario" onClick={()=>borrar(medidor)}>Eliminar</button></td>
                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </article>

        </div>
    );
}


export default Medidores;