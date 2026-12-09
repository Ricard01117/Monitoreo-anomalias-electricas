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
    cambiarEstadoAnomalia,
    obtenerAnomalias
} from "../servicios/api";


function Anomalias() {
    const [error,setError]=useState("");

    const [
        anomalias,
        setAnomalias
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
        filtro,
        setFiltro
    ] = useState("todas");

    const [
        procesando,
        setProcesando
    ] = useState(null);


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


            setAnomalias(
                await obtenerAnomalias()
            );

        } catch(e) {setError(e.message);} finally {

            setCargando(false);
            setActualizando(false);

        }
    }


    async function cambiarEstado(
        id,
        estado
    ) {

        try {

            setProcesando(id);


            await cambiarEstadoAnomalia(
                id,
                estado
            );


            await cargar();

        } catch(e) {setError(e.message);} finally {

            setProcesando(null);

        }
    }


    const estadisticas =
        useMemo(
            () => {

                const criticas =
                    anomalias.filter(
                        (anomalia) =>
                            anomalia.gravedad
                            === "CRITICO"
                    ).length;


                const pendientes =
                    anomalias.filter(
                        (anomalia) =>
                            anomalia.estado
                            === "pendiente"
                    ).length;


                return {
                    total:
                        anomalias.length,

                    criticas,

                    advertencias:
                        anomalias.length
                        - criticas,

                    pendientes
                };

            },
            [anomalias]
        );


    const anomaliasFiltradas =
        useMemo(
            () => {

                if (
                    filtro === "criticas"
                ) {

                    return anomalias.filter(
                        (anomalia) =>
                            anomalia.gravedad
                            === "CRITICO"
                    );

                }


                if (
                    filtro === "pendientes"
                ) {

                    return anomalias.filter(
                        (anomalia) =>
                            anomalia.estado
                            === "pendiente"
                    );

                }


                return anomalias;

            },
            [
                anomalias,
                filtro
            ]
        );


    return (
        <div>

            <section className="titulo-pagina">

                <div>

                    <h1>
                        Anomalías
                    </h1>

                    <p>
                        Eventos que requieren revisión
                    </p>

                </div>


                <div className="cabecera-pagina-acciones">

                    <AyudaVoz
                        titulo="Detección de anomalías"

                        descripcion="Esta pantalla muestra lecturas que el sistema identificó fuera del comportamiento esperado."

                        puntos={[
                            "Críticas indica los eventos de mayor prioridad.",
                            "Desviación muestra cuánto se separó el valor de su referencia.",
                            "Pendiente significa que el evento todavía requiere revisión.",
                            "El botón Revisar permite registrar que el evento ya fue atendido."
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

                </div>

            </section>


            {error&&<p role="alert" className="estado-pagina estado-pagina--error">{error}</p>}
            <section className="metricas">

                <TarjetaMetrica
                    titulo="Detectadas"
                    valor={
                        estadisticas.total
                    }
                    descripcion="Eventos registrados"
                />


                <TarjetaMetrica
                    titulo="Críticas"
                    valor={
                        estadisticas.criticas
                    }
                    descripcion="Mayor prioridad"
                    tipo="critica"
                />


                <TarjetaMetrica
                    titulo="Advertencias"
                    valor={
                        estadisticas.advertencias
                    }
                    descripcion="Requieren seguimiento"
                    tipo="advertencia"
                />


                <TarjetaMetrica
                    titulo="Pendientes"
                    valor={
                        estadisticas.pendientes
                    }
                    descripcion="Sin revisar"
                />

            </section>


            <article className="bloque">

                <div className="bloque__titulo">

                    <div>

                        <h3>
                            Eventos detectados
                        </h3>

                        <p>
                            Selecciona qué eventos deseas revisar
                        </p>

                    </div>


                    <div className="filtros-anomalias">

                        <button
                            className={
                                filtro === "todas"
                                    ? "filtro-anomalia filtro-anomalia--activo"
                                    : "filtro-anomalia"
                            }

                            onClick={() =>
                                setFiltro(
                                    "todas"
                                )
                            }
                        >
                            Todas
                        </button>


                        <button
                            className={
                                filtro === "criticas"
                                    ? "filtro-anomalia filtro-anomalia--activo"
                                    : "filtro-anomalia"
                            }

                            onClick={() =>
                                setFiltro(
                                    "criticas"
                                )
                            }
                        >
                            Críticas
                        </button>


                        <button
                            className={
                                filtro === "pendientes"
                                    ? "filtro-anomalia filtro-anomalia--activo"
                                    : "filtro-anomalia"
                            }

                            onClick={() =>
                                setFiltro(
                                    "pendientes"
                                )
                            }
                        >
                            Pendientes
                        </button>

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
                                    <th>Medidor</th>
                                    <th>Valor</th>
                                    <th>Referencia</th>
                                    <th>Desviación</th>
                                    <th>Gravedad</th>
                                    <th>Estado</th>
                                    <th>Acción</th>
                                </tr>

                            </thead>


                            <tbody>

                                {anomaliasFiltradas.map(
                                    (anomalia) => (

                                        <tr
                                            key={
                                                anomalia.id
                                            }

                                            className={
                                                anomalia.gravedad
                                                === "CRITICO"
                                                    ? "fila-anomalia-critica"
                                                    : ""
                                            }
                                        >

                                            <td>
                                                <strong>
                                                    MED-
                                                    {
                                                        String(
                                                            anomalia.medidor_id
                                                        ).padStart(
                                                            3,
                                                            "0"
                                                        )
                                                    }
                                                </strong>
                                            </td>


                                            <td>
                                                {
                                                    anomalia.valor_actual
                                                }
                                            </td>


                                            <td>
                                                {
                                                    anomalia.valor_referencia
                                                }
                                            </td>


                                            <td>

                                                <strong>
                                                    {
                                                        anomalia
                                                            .porcentaje_desviacion
                                                    } %
                                                </strong>

                                            </td>


                                            <td>

                                                <span
                                                    className={
                                                        anomalia.gravedad
                                                        === "CRITICO"
                                                            ? "insignia insignia--critica"
                                                            : "insignia insignia--advertencia"
                                                    }
                                                >

                                                    {
                                                        anomalia.gravedad
                                                    }

                                                </span>

                                            </td>


                                            <td>
                                                {
                                                    anomalia.estado
                                                }
                                            </td>


                                            <td>

                                                {
                                                    anomalia.estado
                                                    === "pendiente"
                                                    && (

                                                        <button
                                                            className="boton-tabla"

                                                            disabled={
                                                                procesando
                                                                === anomalia.id
                                                            }

                                                            onClick={() =>
                                                                cambiarEstado(
                                                                    anomalia.id,
                                                                    "revisada"
                                                                )
                                                            }
                                                        >

                                                            Revisar

                                                        </button>

                                                    )
                                                }


                                                {
                                                    anomalia.estado
                                                    === "revisada"
                                                    && (

                                                        <button
                                                            className="boton-tabla"

                                                            disabled={
                                                                procesando
                                                                === anomalia.id
                                                            }

                                                            onClick={() =>
                                                                cambiarEstado(
                                                                    anomalia.id,
                                                                    "cerrada"
                                                                )
                                                            }
                                                        >

                                                            Cerrar

                                                        </button>

                                                    )
                                                }


                                                {
                                                    anomalia.estado
                                                    === "cerrada"
                                                    && (

                                                        <span className="texto-cerrado">
                                                            Cerrada
                                                        </span>

                                                    )
                                                }

                                            </td>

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


export default Anomalias;