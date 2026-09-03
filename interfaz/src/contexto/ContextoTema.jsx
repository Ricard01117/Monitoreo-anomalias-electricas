import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";


const ContextoTema =
    createContext(null);


const configuracionInicial = {
    colorPrincipal: "esmeralda",

    colorGrafica: "esmeralda",

    degradadoGrafica: true,

    mostrarMapa: true,

    tarjetas: {
        medidores: true,
        lecturas: true,
        anomalias: true,
        criticas: true
    },

    graficas: {
        consumo: true,
        resumen: true,
        medidores: true,
        estadoLecturas: true
    },

    tipoGraficaConsumo:
        "linea",

    tipoGraficaMedidores:
        "barras"
};


const coloresPrincipales = {
    azul: {
        color: "#2f6fed",
        texto: "#ffffff"
    },

    turquesa: {
        color: "#13b5d1",
        texto: "#071518"
    },

    violeta: {
        color: "#875bf7",
        texto: "#ffffff"
    },

    esmeralda: {
        color: "#32d583",
        texto: "#06130d"
    },

    rubi: {
        color: "#e62e4d",
        texto: "#ffffff"
    }
};


const coloresGraficas = {
    rojo: {
        principal: "#f04444",
        secundario: "#f97066"
    },

    azul: {
        principal: "#2f6fed",
        secundario: "#53b1fd"
    },

    aqua: {
        principal: "#13b5d1",
        secundario: "#67e3f9"
    },

    amarillo: {
        principal: "#f5b700",
        secundario: "#fedf89"
    },

    esmeralda: {
        principal: "#12b981",
        secundario: "#6ce9a6"
    },

    lila: {
        principal: "#875bf7",
        secundario: "#b692f6"
    },

    multicolor: {
        principal: "#2f6fed",
        secundario: "#13b5d1"
    }
};


function leerConfiguracion() {

    try {

        const guardada =
            localStorage.getItem(
                "configuracion_visual"
            );


        if (!guardada) {
            return configuracionInicial;
        }


        const datos =
            JSON.parse(
                guardada
            );


        return {
            ...configuracionInicial,

            ...datos,

            tarjetas: {
                ...configuracionInicial
                    .tarjetas,

                ...(datos.tarjetas || {})
            },

            graficas: {
                ...configuracionInicial
                    .graficas,

                ...(datos.graficas || {})
            }
        };

    } catch {

        return configuracionInicial;

    }
}


export function ProveedorTema({
    children
}) {

    const [
        tema,
        setTema
    ] = useState(
        () =>
            localStorage
                .getItem("tema")
            ||
            "claro"
    );


    const [
        configuracion,
        setConfiguracion
    ] = useState(
        leerConfiguracion
    );


    useEffect(
        () => {

            document
                .documentElement
                .setAttribute(
                    "data-tema",
                    tema
                );


            localStorage.setItem(
                "tema",
                tema
            );

        },
        [tema]
    );


    useEffect(
        () => {

            localStorage.setItem(
                "configuracion_visual",
                JSON.stringify(
                    configuracion
                )
            );


            const colorPrincipal =
                coloresPrincipales[
                    configuracion
                        .colorPrincipal
                ]
                ||
                coloresPrincipales
                    .esmeralda;


            const colorGrafica =
                coloresGraficas[
                    configuracion
                        .colorGrafica
                ]
                ||
                coloresGraficas
                    .esmeralda;


            document
                .documentElement
                .style
                .setProperty(
                    "--primario",
                    colorPrincipal.color
                );


            document
                .documentElement
                .style
                .setProperty(
                    "--primario-texto",
                    colorPrincipal.texto
                );


            document
                .documentElement
                .style
                .setProperty(
                    "--grafica-principal",
                    colorGrafica.principal
                );


            document
                .documentElement
                .style
                .setProperty(
                    "--grafica-secundaria",
                    colorGrafica.secundario
                );

        },
        [configuracion]
    );


    function actualizarConfiguracion(
        nuevosValores
    ) {

        setConfiguracion(
            (actual) => ({
                ...actual,
                ...nuevosValores
            })
        );
    }


    function cambiarTarjeta(
        nombre
    ) {

        setConfiguracion(
            (actual) => ({
                ...actual,

                tarjetas: {
                    ...actual.tarjetas,

                    [nombre]:
                        !actual
                            .tarjetas[nombre]
                }
            })
        );
    }


    function cambiarGrafica(
        nombre
    ) {

        setConfiguracion(
            (actual) => ({
                ...actual,

                graficas: {
                    ...actual.graficas,

                    [nombre]:
                        !actual
                            .graficas[nombre]
                }
            })
        );
    }


    return (
        <ContextoTema.Provider
            value={{
                tema,
                setTema,

                configuracion,

                actualizarConfiguracion,

                cambiarTarjeta,

                cambiarGrafica
            }}
        >

            {children}

        </ContextoTema.Provider>
    );
}


export function usarTema() {

    const contexto =
        useContext(
            ContextoTema
        );


    if (!contexto) {

        throw new Error(
            "usarTema debe utilizarse dentro de ProveedorTema"
        );

    }


    return contexto;
}