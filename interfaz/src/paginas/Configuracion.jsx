import {
    Activity,
    Check,
    LayoutDashboard,
    MapPin,
    Moon,
    Palette,
    Sun,
    Zap
} from "lucide-react";

import AyudaVoz
    from "../componentes/estructura/AyudaVoz";

import {
    usarTema
} from "../contexto/ContextoTema";

import "../estilos/configuracion.css";


const temas = [
    {
        id: "claro",
        nombre: "Claro",
        descripcion:
            "Interfaz limpia y luminosa.",
        icono: Sun
    },
    {
        id: "oscuro",
        nombre: "Oscuro",
        descripcion:
            "Diseño oscuro de alto contraste.",
        icono: Moon
    },
    {
        id: "fluorescente",
        nombre: "Fluorescente",
        descripcion:
            "Negro y verde para monitoreo.",
        icono: Zap
    }
];


const coloresPrincipales = [
    {
        id: "azul",
        nombre: "Azul",
        color: "#2f6fed"
    },
    {
        id: "turquesa",
        nombre: "Turquesa",
        color: "#13b5d1"
    },
    {
        id: "violeta",
        nombre: "Violeta",
        color: "#875bf7"
    },
    {
        id: "esmeralda",
        nombre: "Esmeralda",
        color: "#32d583"
    },
    {
        id: "rubi",
        nombre: "Rubí",
        color: "#e62e4d"
    }
];


const coloresGraficas = [
    {
        id: "rojo",
        nombre: "Rojas",
        colores: ["#f04444"]
    },
    {
        id: "azul",
        nombre: "Azules",
        colores: ["#2f6fed"]
    },
    {
        id: "aqua",
        nombre: "Verde aqua",
        colores: ["#13b5d1"]
    },
    {
        id: "amarillo",
        nombre: "Amarillas",
        colores: ["#f5b700"]
    },
    {
        id: "esmeralda",
        nombre: "Verde esmeralda",
        colores: ["#12b981"]
    },
    {
        id: "lila",
        nombre: "Lilas",
        colores: ["#875bf7"]
    },
    {
        id: "multicolor",
        nombre: "Multicolor",
        colores: [
            "#2f6fed",
            "#f04444",
            "#12b981",
            "#f5b700",
            "#875bf7",
            "#13b5d1"
        ]
    }
];


function Interruptor({
    activo,
    onChange
}) {

    return (
        <button
            type="button"
            className={
                activo
                    ? "interruptor interruptor--activo"
                    : "interruptor"
            }
            onClick={onChange}
            aria-pressed={activo}
        >
            <span />
        </button>
    );
}


/* =========================================
   EJEMPLOS DE LOS TIPOS DE GRÁFICA
========================================= */

function VistaPreviaTipoGrafica({
    tipo
}) {

    if (tipo === "barras") {

        return (
            <div className="ejemplo-grafica ejemplo-grafica--barras">

                {[45, 70, 55, 88, 65, 78].map(
                    (
                        altura,
                        indice
                    ) => (

                        <span
                            key={indice}
                            style={{
                                height:
                                    `${altura}%`
                            }}
                        />

                    )
                )}

            </div>
        );
    }


    if (tipo === "area") {

        return (
            <div className="ejemplo-grafica ejemplo-grafica--svg">

                <svg
                    viewBox="0 0 500 150"
                    preserveAspectRatio="none"
                >

                    <defs>

                        <linearGradient
                            id="degradado-area-configuracion"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >

                            <stop
                                offset="0%"
                                stopColor="var(--grafica-principal)"
                                stopOpacity="0.55"
                            />

                            <stop
                                offset="100%"
                                stopColor="var(--grafica-principal)"
                                stopOpacity="0.05"
                            />

                        </linearGradient>

                    </defs>


                    <path
                        className="ejemplo-area__relleno"
                        d="
                            M 0 120
                            L 70 95
                            L 140 102
                            L 210 70
                            L 280 82
                            L 350 45
                            L 420 55
                            L 500 25
                            L 500 150
                            L 0 150
                            Z
                        "
                    />


                    <path
                        className="ejemplo-area__linea"
                        d="
                            M 0 120
                            L 70 95
                            L 140 102
                            L 210 70
                            L 280 82
                            L 350 45
                            L 420 55
                            L 500 25
                        "
                    />

                </svg>

            </div>
        );
    }


    if (tipo === "pastel") {

        return (
            <div className="ejemplo-grafica ejemplo-grafica--pastel">

                <div className="ejemplo-pastel">

                    <div className="ejemplo-pastel__centro" />

                </div>


                <div className="ejemplo-pastel__leyenda">

                    <span>
                        <i />
                        Medidor 1
                    </span>

                    <span>
                        <i />
                        Medidor 2
                    </span>

                    <span>
                        <i />
                        Medidor 3
                    </span>

                </div>

            </div>
        );
    }


    /* LÍNEA */

    return (
        <div className="ejemplo-grafica ejemplo-grafica--svg">

            <svg
                viewBox="0 0 500 150"
                preserveAspectRatio="none"
            >

                <path
                    className="ejemplo-linea"
                    d="
                        M 0 115
                        L 70 90
                        L 140 105
                        L 210 65
                        L 280 82
                        L 350 42
                        L 420 55
                        L 500 25
                    "
                />

                <circle
                    cx="70"
                    cy="90"
                    r="5"
                />

                <circle
                    cx="210"
                    cy="65"
                    r="5"
                />

                <circle
                    cx="350"
                    cy="42"
                    r="5"
                />

                <circle
                    cx="500"
                    cy="25"
                    r="5"
                />

            </svg>

        </div>
    );
}


function SelectorGrafica({
    titulo,
    tipos,
    seleccionado,
    onChange
}) {

    return (
        <div className="configuracion-panel configuracion-panel--grafica">

            <h3>
                {titulo}
            </h3>


            <div className="selector-tipo-grafica selector-tipo-grafica--ejemplos">

                {tipos.map(
                    ({
                        id,
                        nombre
                    }) => (

                        <button
                            key={id}
                            type="button"
                            className={
                                seleccionado === id
                                    ? "tipo-grafica tipo-grafica--activo"
                                    : "tipo-grafica"
                            }
                            onClick={() =>
                                onChange(id)
                            }
                        >

                            {nombre}

                            {seleccionado === id && (
                                <Check size={14} />
                            )}

                        </button>

                    )
                )}

            </div>


            <div className="vista-tipo-seleccionado">

                <div className="vista-tipo-seleccionado__cabecera">

                    <span>
                        Vista previa
                    </span>

                    <strong>
                        {
                            tipos.find(
                                (tipo) =>
                                    tipo.id === seleccionado
                            )?.nombre
                        }
                    </strong>

                </div>


                <VistaPreviaTipoGrafica
                    tipo={seleccionado}
                />

            </div>


            <div className="ejemplos-tipos">

                {tipos.map(
                    ({
                        id,
                        nombre
                    }) => (

                        <button
                            type="button"
                            key={id}
                            className={
                                seleccionado === id
                                    ? "ejemplo-tipo ejemplo-tipo--activo"
                                    : "ejemplo-tipo"
                            }
                            onClick={() =>
                                onChange(id)
                            }
                        >

                            <div className="ejemplo-tipo__miniatura">

                                <VistaPreviaTipoGrafica
                                    tipo={id}
                                />

                            </div>

                            <span>
                                {nombre}
                            </span>

                        </button>

                    )
                )}

            </div>

        </div>
    );
}


function Configuracion() {

    const {
        tema,
        setTema,
        configuracion,
        actualizarConfiguracion,
        cambiarTarjeta,
        cambiarGrafica
    } = usarTema();


    return (
        <div className="configuracion-pagina">

            {/* =========================
                ENCABEZADO
            ========================= */}

            <section className="configuracion-encabezado">

                <div>

                    <span className="configuracion-etiqueta">
                        Personalización
                    </span>

                    <h1>
                        Configuración
                    </h1>

                    <p>
                        Personaliza la apariencia,
                        las gráficas y el contenido
                        principal del sistema.
                    </p>

                </div>


                <div className="configuracion-acciones">

                    <AyudaVoz
                        titulo="Sistema de monitoreo eléctrico"
                        descripcion="Esta aplicación permite monitorear consumo eléctrico, analizar zonas de México y detectar comportamientos anormales."
                        puntos={[
                            "Panel muestra el mapa y un resumen general del sistema.",
                            "Monitoreo permite revisar consumo, voltaje, corriente y frecuencia.",
                            "Anomalías muestra eventos fuera del comportamiento esperado.",
                            "Medidores permite administrar los dispositivos registrados.",
                            "Configuración permite personalizar colores, gráficas y elementos visibles.",
                            "Todas las preferencias visuales se guardan automáticamente."
                        ]}
                    />


                    <div className="guardado-automatico">

                        <Check size={16} />

                        Preferencias guardadas automáticamente

                    </div>

                </div>

            </section>


            {/* =========================
                APARIENCIA
            ========================= */}

            <section className="configuracion-bloque">

                <div className="configuracion-bloque__titulo">

                    <Palette size={23} />

                    <div>

                        <h2>
                            Apariencia
                        </h2>

                        <p>
                            Elige la identidad visual del sistema.
                        </p>

                    </div>

                </div>


                <div className="tema-grid">

                    {temas.map(
                        ({
                            id,
                            nombre,
                            descripcion,
                            icono: Icono
                        }) => (

                            <button
                                key={id}
                                type="button"
                                className={
                                    tema === id
                                        ? "tema-config tema-config--activo"
                                        : "tema-config"
                                }
                                onClick={() =>
                                    setTema(id)
                                }
                            >

                                <div
                                    className={
                                        `tema-config__vista tema-config__vista--${id}`
                                    }
                                >

                                    <span />

                                    <div>
                                        <i />
                                        <i />
                                        <i />
                                    </div>

                                </div>


                                <div className="tema-config__nombre">

                                    <Icono size={16} />

                                    <strong>
                                        {nombre}
                                    </strong>

                                    {tema === id && (
                                        <Check
                                            size={17}
                                            className="tema-check"
                                        />
                                    )}

                                </div>


                                <p>
                                    {descripcion}
                                </p>

                            </button>

                        )
                    )}

                </div>


                <div className="configuracion-separador" />


                <div className="configuracion-subtitulo">

                    <h3>
                        Color principal
                    </h3>

                    <p>
                        Cambia botones, menú, iconos
                        y elementos seleccionados.
                    </p>

                </div>


                <div className="colores-principales">

                    {coloresPrincipales.map(
                        (opcion) => (

                            <button
                                key={opcion.id}
                                type="button"
                                className={
                                    configuracion.colorPrincipal
                                    === opcion.id
                                        ? "color-principal color-principal--activo"
                                        : "color-principal"
                                }
                                onClick={() =>
                                    actualizarConfiguracion({
                                        colorPrincipal:
                                            opcion.id
                                    })
                                }
                            >

                                <span
                                    style={{
                                        backgroundColor:
                                            opcion.color
                                    }}
                                />

                                {opcion.nombre}


                                {configuracion.colorPrincipal === opcion.id && (
                                    <Check size={15} />
                                )}

                            </button>

                        )
                    )}

                </div>

            </section>


            {/* =========================
                COLOR DE GRÁFICAS
            ========================= */}

            <section className="configuracion-bloque">

                <div className="configuracion-bloque__titulo">

                    <Activity size={23} />

                    <div>

                        <h2>
                            Color de las gráficas
                        </h2>

                        <p>
                            Selecciona el estilo de color
                            utilizado en las visualizaciones.
                        </p>

                    </div>

                </div>


                <div className="colores-graficas">

                    {coloresGraficas.map(
                        (opcion) => (

                            <button
                                key={opcion.id}
                                type="button"
                                className={
                                    configuracion.colorGrafica
                                    === opcion.id
                                        ? "color-grafica color-grafica--activo"
                                        : "color-grafica"
                                }
                                onClick={() =>
                                    actualizarConfiguracion({
                                        colorGrafica:
                                            opcion.id
                                    })
                                }
                            >

                                <div className="color-grafica__muestra">

                                    {opcion.colores.map(
                                        (
                                            color,
                                            indice
                                        ) => (

                                            <span
                                                key={indice}
                                                style={{
                                                    backgroundColor:
                                                        color
                                                }}
                                            />

                                        )
                                    )}

                                </div>


                                <strong>

                                    {opcion.nombre}

                                    {
                                        configuracion.colorGrafica
                                        === opcion.id
                                        && (
                                            <Check size={16} />
                                        )
                                    }

                                </strong>

                            </button>

                        )
                    )}

                </div>


                <div className="configuracion-separador" />


                <div className="configuracion-subtitulo">

                    <h3>
                        Vista previa del color
                    </h3>

                    <p>
                        Ejemplo de barras utilizando
                        el color seleccionado.
                    </p>

                </div>


                <div className="vista-previa-grafica">

                    {[45, 70, 55, 82, 63, 76].map(
                        (
                            altura,
                            indice
                        ) => (

                            <span
                                key={indice}
                                style={{
                                    height:
                                        `${altura}%`
                                }}
                            />

                        )
                    )}

                </div>


                <div className="opcion-linea">

                    <div>

                        <strong>
                            Degradados en gráficas
                        </strong>

                        <span>
                            Utiliza transiciones de color en áreas.
                        </span>

                    </div>


                    <Interruptor
                        activo={
                            configuracion
                                .degradadoGrafica
                        }
                        onChange={() =>
                            actualizarConfiguracion({
                                degradadoGrafica:
                                    !configuracion
                                        .degradadoGrafica
                            })
                        }
                    />

                </div>

            </section>


            {/* =========================
                PANEL PRINCIPAL
            ========================= */}

            <section className="configuracion-bloque">

                <div className="configuracion-bloque__titulo">

                    <LayoutDashboard size={23} />

                    <div>

                        <h2>
                            Panel principal
                        </h2>

                        <p>
                            Decide qué información
                            quieres mostrar.
                        </p>

                    </div>

                </div>


                <div className="configuracion-dos-columnas">

                    <div className="configuracion-panel">

                        <h3>
                            Tarjetas visibles
                        </h3>


                        {[
                            [
                                "medidores",
                                "Medidores activos"
                            ],
                            [
                                "lecturas",
                                "Lecturas"
                            ],
                            [
                                "anomalias",
                                "Anomalías"
                            ],
                            [
                                "criticas",
                                "Críticas"
                            ]
                        ].map(
                            ([
                                id,
                                nombre
                            ]) => (

                                <div
                                    className="opcion-linea"
                                    key={id}
                                >

                                    <strong>
                                        {nombre}
                                    </strong>

                                    <Interruptor
                                        activo={
                                            configuracion
                                                .tarjetas[id]
                                        }
                                        onChange={() =>
                                            cambiarTarjeta(
                                                id
                                            )
                                        }
                                    />

                                </div>

                            )
                        )}

                    </div>


                    <div className="configuracion-panel">

                        <h3>
                            Gráficas visibles
                        </h3>


                        {[
                            [
                                "consumo",
                                "Consumo reciente"
                            ],
                            [
                                "resumen",
                                "Resumen de consumo"
                            ],
                            [
                                "medidores",
                                "Consumo por medidor"
                            ],
                            [
                                "estadoLecturas",
                                "Estado de lecturas"
                            ]
                        ].map(
                            ([
                                id,
                                nombre
                            ]) => (

                                <div
                                    className="opcion-linea"
                                    key={id}
                                >

                                    <strong>
                                        {nombre}
                                    </strong>

                                    <Interruptor
                                        activo={
                                            configuracion
                                                .graficas[id]
                                        }
                                        onChange={() =>
                                            cambiarGrafica(
                                                id
                                            )
                                        }
                                    />

                                </div>

                            )
                        )}

                    </div>

                </div>

            </section>


            {/* =========================
                TIPOS DE GRÁFICAS
            ========================= */}

            <section className="configuracion-bloque">

                <div className="configuracion-bloque__titulo">

                    <Activity size={23} />

                    <div>

                        <h2>
                            Tipo de gráficas
                        </h2>

                        <p>
                            Selecciona cómo quieres
                            representar la información.
                        </p>

                    </div>

                </div>


                <div className="configuracion-dos-columnas">

                    <SelectorGrafica
                        titulo="Consumo reciente"

                        tipos={[
                            {
                                id: "linea",
                                nombre: "Línea"
                            },
                            {
                                id: "area",
                                nombre: "Área"
                            },
                            {
                                id: "barras",
                                nombre: "Barras"
                            }
                        ]}

                        seleccionado={
                            configuracion
                                .tipoGraficaConsumo
                        }

                        onChange={
                            (tipo) =>
                                actualizarConfiguracion({
                                    tipoGraficaConsumo:
                                        tipo
                                })
                        }
                    />


                    <SelectorGrafica
                        titulo="Consumo por medidor"

                        tipos={[
                            {
                                id: "barras",
                                nombre: "Barras"
                            },
                            {
                                id: "linea",
                                nombre: "Línea"
                            },
                            {
                                id: "area",
                                nombre: "Área"
                            },
                            {
                                id: "pastel",
                                nombre: "Pastel"
                            }
                        ]}

                        seleccionado={
                            configuracion
                                .tipoGraficaMedidores
                        }

                        onChange={
                            (tipo) =>
                                actualizarConfiguracion({
                                    tipoGraficaMedidores:
                                        tipo
                                })
                        }
                    />

                </div>

            </section>


            {/* =========================
                MAPA
            ========================= */}

            <section className="configuracion-bloque">

                <div className="configuracion-bloque__titulo">

                    <MapPin size={23} />

                    <div>

                        <h2>
                            Mapa
                        </h2>

                        <p>
                            Configura la visualización
                            geográfica del Panel.
                        </p>

                    </div>

                </div>


                <div className="opcion-linea opcion-linea--grande">

                    <div>

                        <strong>
                            Mostrar mapa de México
                        </strong>

                        <span>
                            Permite seleccionar una zona
                            y analizar medidores cercanos.
                        </span>

                    </div>


                    <Interruptor
                        activo={
                            configuracion
                                .mostrarMapa
                        }
                        onChange={() =>
                            actualizarConfiguracion({
                                mostrarMapa:
                                    !configuracion
                                        .mostrarMapa
                            })
                        }
                    />

                </div>

            </section>

        </div>
    );
}


export default Configuracion;