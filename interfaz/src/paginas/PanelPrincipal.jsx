import {
    useEffect,
    useState
} from "react";

import AyudaVoz
    from "../componentes/estructura/AyudaVoz";

import MapaMexico
    from "../componentes/mapa/MapaMexico";

import GraficaConsumo
    from "../componentes/panel/GraficaConsumo";

import GraficaEstadoLecturas
    from "../componentes/panel/GraficaEstadoLecturas";

import GraficaMedidores
    from "../componentes/panel/GraficaMedidores";

import TablaAnomalias
    from "../componentes/panel/TablaAnomalias";

import TarjetaMetrica
    from "../componentes/panel/TarjetaMetrica";

import {
    useTema
} from "../contexto/ContextoTema";

import {
    obtenerAnalisisGeneral,
    obtenerAnomalias,
    obtenerLecturas,
    obtenerResumenPanel
} from "../servicios/api";


function PanelPrincipal() {

    const {
        configuracion
    } = useTema();


    const [
        resumenGeneral,
        setResumenGeneral
    ] = useState(null);

    const [
        analisisGeneral,
        setAnalisisGeneral
    ] = useState(null);

    const [
        lecturasGenerales,
        setLecturasGenerales
    ] = useState([]);

    const [
        anomaliasGenerales,
        setAnomaliasGenerales
    ] = useState([]);

    const [
        datosZona,
        setDatosZona
    ] = useState(null);

    const [
        cargando,
        setCargando
    ] = useState(true);

    const [
        actualizando,
        setActualizando
    ] = useState(false);

    const [
        ultimaActualizacion,
        setUltimaActualizacion
    ] = useState(null);

    const [
        actualizadoRecientemente,
        setActualizadoRecientemente
    ] = useState(false);

    const [
        error,
        setError
    ] = useState("");


    useEffect(() => {

        cargarDatosGenerales();

    }, []);


    async function cargarDatosGenerales(
        esActualizacion = false
    ) {

        try {

            setError("");


            if (esActualizacion) {

                setActualizando(true);

                setActualizadoRecientemente(
                    false
                );

            }


            const [
                resumen,
                analisis,
                lecturas,
                anomalias
            ] = await Promise.all([

                obtenerResumenPanel(),

                obtenerAnalisisGeneral(),

                obtenerLecturas(),

                obtenerAnomalias()

            ]);


            setResumenGeneral(
                resumen
            );


            setAnalisisGeneral(
                analisis
            );


            setLecturasGenerales(
                lecturas
            );


            setAnomaliasGenerales(
                anomalias
            );


            setUltimaActualizacion(
                new Date()
            );


            if (esActualizacion) {

                setActualizadoRecientemente(
                    true
                );


                setTimeout(
                    () => {

                        setActualizadoRecientemente(
                            false
                        );

                    },
                    2200
                );

            }

        } catch (
            errorCarga
        ) {

            console.error(
                errorCarga
            );


            setError(
                errorCarga.message
            );

        } finally {

            setCargando(false);

            setActualizando(false);

        }
    }


    function manejarZonaAnalizada(
        datos
    ) {

        setDatosZona(
            datos
        );


        setUltimaActualizacion(
            new Date()
        );


        setActualizadoRecientemente(
            true
        );


        setTimeout(
            () => {

                setActualizadoRecientemente(
                    false
                );

            },
            2200
        );

    }


    function regresarVistaGeneral() {

        setDatosZona(
            null
        );

    }


    const resumen =
        datosZona
            ? datosZona.resumen
            : resumenGeneral;


    const analisis =
        datosZona
            ? datosZona.analisis
            : analisisGeneral;


    const lecturas =
        datosZona
            ? datosZona.lecturas_recientes
            : lecturasGenerales;


    const anomalias =
        datosZona
            ? datosZona.anomalias_recientes
            : anomaliasGenerales;


    const medidoresGrafica =
        datosZona
            ? (
                datosZona.ranking
                || []
            )
            : [];


    const claveActualizacion =
        ultimaActualizacion
            ? ultimaActualizacion.getTime()
            : 0;


    const tarjetasVisibles =
        Object.values(
            configuracion.tarjetas
        ).some(Boolean);


    const mostrarBloqueConsumo =
        configuracion
            .graficas
            .consumo
        ||
        configuracion
            .graficas
            .resumen;


    const mostrarBloqueAdicional =
        configuracion
            .graficas
            .medidores
        ||
        configuracion
            .graficas
            .estadoLecturas;


    const soloUnaGraficaConsumo =
        Number(
            configuracion
                .graficas
                .consumo
        )
        +
        Number(
            configuracion
                .graficas
                .resumen
        )
        === 1;


    const soloUnaGraficaAdicional =
        Number(
            configuracion
                .graficas
                .medidores
        )
        +
        Number(
            configuracion
                .graficas
                .estadoLecturas
        )
        === 1;


    if (cargando) {

        return (
            <div className="estado-pagina">

                Cargando información...

            </div>
        );
    }


    if (
        error
        &&
        !resumenGeneral
    ) {

        return (
            <div
                className="
                    estado-pagina
                    estado-pagina--error
                "
            >

                {error}

            </div>
        );
    }


    return (
        <div>

            {/* =====================================
                MAPA
            ===================================== */}

            {configuracion.mostrarMapa && (

                <MapaMexico
                    onZonaAnalizada={
                        manejarZonaAnalizada
                    }
                />

            )}


            {/* =====================================
                ZONA ACTIVA
            ===================================== */}

            <p className="estado-monitoreo">Modo demostración: lecturas sintéticas y registros guardados en este navegador. No hay conexión con medidores físicos.</p>

            {datosZona && (

                <div className="contexto-zona-panel">

                    <div>

                        <strong>
                            Zona seleccionada activa
                        </strong>

                        <span>

                            Radio analizado:{" "}

                            {
                                datosZona.radio_km
                            } km

                            {" · "}

                            {
                                datosZona.datos_simulados
                                    ? "Datos sintéticos"
                                    : "Datos registrados"
                            }

                        </span>

                    </div>


                    <button
                        className="
                            boton
                            boton--secundario
                        "

                        type="button"

                        onClick={
                            regresarVistaGeneral
                        }
                    >

                        Ver datos generales

                    </button>

                </div>

            )}


            {/* =====================================
                ENCABEZADO
            ===================================== */}

            <section className="titulo-pagina">

                <div>

                    <h1>

                        {
                            datosZona
                                ? "Panel de la zona"
                                : "Panel principal"
                        }

                    </h1>


                    <p>

                        {
                            datosZona
                                ? `Información correspondiente al radio de ${datosZona.radio_km} km`
                                : "Estado general del sistema"
                        }

                    </p>


                    <span className="estado-monitoreo">

                        <span className="estado-punto" />

                        Monitoreo activo


                        {ultimaActualizacion && (

                            <>

                                {" · "}

                                Actualizado a las{" "}

                                <strong>

                                    {
                                        ultimaActualizacion
                                            .toLocaleTimeString(
                                                "es-MX"
                                            )
                                    }

                                </strong>

                            </>

                        )}

                    </span>

                </div>


                <div className="cabecera-pagina-acciones">

                    <AyudaVoz
                        titulo="Sistema de monitoreo eléctrico"

                        descripcion="Este sistema permite monitorear consumo eléctrico, detectar comportamientos anormales y analizar medidores por ubicación en México."

                        puntos={[
                            "El Panel muestra un resumen general del sistema.",
                            "El mapa permite seleccionar una ubicación de México y definir un radio de análisis.",
                            "Al analizar una zona se muestran los medidores cercanos y se ordenan según su consumo.",
                            "Monitoreo permite consultar las lecturas de consumo, voltaje, corriente y frecuencia.",
                            "Anomalías muestra automáticamente los eventos que se alejan del comportamiento esperado.",
                            "Medidores permite consultar y registrar los dispositivos utilizados por el sistema.",
                            "Las gráficas permiten identificar rápidamente tendencias, picos de consumo y medidores con mayor consumo.",
                            "El botón Actualizar vuelve a consultar la información disponible y registra la hora de actualización.",
                            "Configuración permite cambiar colores, tipo de gráfica y decidir qué información aparece en el Panel."
                        ]}
                    />


                    {!datosZona && (

                        <button
                            className="
                                boton
                                boton--secundario
                                boton-actualizar
                            "

                            type="button"

                            disabled={
                                actualizando
                            }

                            onClick={() =>
                                cargarDatosGenerales(
                                    true
                                )
                            }
                        >

                            {
                                actualizando
                                    ? "Actualizando..."
                                    : actualizadoRecientemente
                                        ? "✓ Actualizado"
                                        : "Actualizar"
                            }

                        </button>

                    )}

                </div>

            </section>


            {/* =====================================
                ERROR
            ===================================== */}

            {error && (

                <div className="mensaje-actualizacion-error">

                    No fue posible actualizar:
                    {" "}
                    {error}

                </div>

            )}


            {/* =====================================
                TARJETAS
            ===================================== */}

            {tarjetasVisibles && (

                <section className="metricas">

                    {configuracion
                        .tarjetas
                        .medidores
                        && (

                            <TarjetaMetrica
                                titulo="Medidores activos"

                                valor={
                                    resumen
                                        .medidores
                                        .activos
                                }

                                descripcion={
                                    datosZona
                                        ? `${resumen.medidores.total} en la zona`
                                        : `${resumen.medidores.total} registrados`
                                }
                            />

                        )}


                    {configuracion
                        .tarjetas
                        .lecturas
                        && (

                            <TarjetaMetrica
                                titulo="Lecturas procesadas"

                                valor={
                                    resumen
                                        .lecturas
                                        .total
                                }

                                descripcion="Registros analizados"
                            />

                        )}


                    {configuracion
                        .tarjetas
                        .anomalias
                        && (

                            <TarjetaMetrica
                                titulo="Anomalías detectadas"

                                valor={
                                    resumen
                                        .anomalias
                                        .total
                                }

                                descripcion={
                                    `${resumen.anomalias.pendientes} pendientes`
                                }

                                tipo="advertencia"
                            />

                        )}


                    {configuracion
                        .tarjetas
                        .criticas
                        && (

                            <TarjetaMetrica
                                titulo="Anomalías críticas"

                                valor={
                                    resumen
                                        .anomalias
                                        .criticas
                                }

                                descripcion="Requieren revisión"

                                tipo="critica"
                            />

                        )}

                </section>

            )}


            {/* =====================================
                CONSUMO RECIENTE + RESUMEN
            ===================================== */}

            {mostrarBloqueConsumo && (

                <section
                    className={
                        soloUnaGraficaConsumo
                            ? "resumen-grid resumen-grid--una"
                            : "resumen-grid"
                    }
                >

                    {configuracion
                        .graficas
                        .consumo
                        && (

                            <GraficaConsumo
                                key={
                                    `consumo-${claveActualizacion}`
                                }

                                lecturas={
                                    lecturas
                                }
                            />

                        )}


                    {configuracion
                        .graficas
                        .resumen
                        && (

                            <article className="bloque">

                                <div className="bloque__titulo">

                                    <div>

                                        <h3>
                                            Resumen de consumo
                                        </h3>

                                        <p>

                                            {
                                                datosZona
                                                    ? "Estadísticas de la zona seleccionada"
                                                    : "Estadísticas generales"
                                            }

                                        </p>

                                    </div>

                                </div>


                                <div className="estadisticas">

                                    <div>

                                        <span>
                                            Promedio
                                        </span>

                                        <strong>

                                            {
                                                analisis
                                                    .consumo
                                                    .promedio
                                            }

                                        </strong>

                                    </div>


                                    <div>

                                        <span>
                                            Máximo
                                        </span>

                                        <strong>

                                            {
                                                analisis
                                                    .consumo
                                                    .maximo
                                            }

                                        </strong>

                                    </div>


                                    <div>

                                        <span>
                                            Mínimo
                                        </span>

                                        <strong>

                                            {
                                                analisis
                                                    .consumo
                                                    .minimo
                                            }

                                        </strong>

                                    </div>


                                    <div>

                                        <span>
                                            Lecturas normales
                                        </span>

                                        <strong>

                                            {
                                                analisis
                                                    .lecturas
                                                    .normales_porcentaje
                                            } %

                                        </strong>

                                    </div>

                                </div>

                            </article>

                        )}

                </section>

            )}


            {/* =====================================
                GRÁFICAS ADICIONALES
            ===================================== */}

            {mostrarBloqueAdicional && (

                <section
                    className={
                        soloUnaGraficaAdicional
                            ? "resumen-grid resumen-grid--una"
                            : "resumen-grid"
                    }
                >

                    {configuracion
                        .graficas
                        .medidores
                        && (

                            <GraficaMedidores
                                lecturas={
                                    lecturas
                                }

                                medidores={
                                    medidoresGrafica
                                }

                                claveActualizacion={
                                    claveActualizacion
                                }
                            />

                        )}


                    {configuracion
                        .graficas
                        .estadoLecturas
                        && (

                            <GraficaEstadoLecturas
                                porcentajeNormal={
                                    analisis
                                        .lecturas
                                        .normales_porcentaje
                                }

                                claveActualizacion={
                                    claveActualizacion
                                }
                            />

                        )}

                </section>

            )}


            {/* =====================================
                ANOMALÍAS RECIENTES
            ===================================== */}

            <article className="bloque">

                <div className="bloque__titulo">

                    <div>

                        <h3>
                            Anomalías recientes
                        </h3>

                        <p>

                            {
                                datosZona
                                    ? "Eventos correspondientes a la zona seleccionada"
                                    : "Eventos que requieren revisión"
                            }

                        </p>

                    </div>

                </div>


                <TablaAnomalias
                    anomalias={
                        anomalias
                    }

                    mostrarLimite
                />

            </article>

        </div>
    );
}


export default PanelPrincipal;