const ES_LOCAL =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";


const URL_API =
    import.meta.env.VITE_API_URL?.trim() ||
    (
        ES_LOCAL
            ? "http://127.0.0.1:8000/api"
            : "https://monitoreo-anomalias-api.onrender.com/api"
    );


async function solicitar(
    ruta,
    opciones = {}
) {
    const configuracion = {
        ...opciones,

        headers: {
            "Content-Type":
                "application/json",

            ...opciones.headers
        }
    };


    try {
        const respuesta =
            await fetch(
                `${URL_API}${ruta}`,
                configuracion
            );


        if (!respuesta.ok) {
            let mensaje =
                `Error ${respuesta.status}`;


            try {
                const datos =
                    await respuesta.json();


                if (datos.detail) {
                    mensaje =
                        typeof datos.detail === "string"
                            ? datos.detail
                            : JSON.stringify(
                                datos.detail
                            );
                }
            } catch {
                // Se conserva el mensaje HTTP.
            }


            throw new Error(
                mensaje
            );
        }


        if (
            respuesta.status === 204
        ) {
            return null;
        }


        return await respuesta.json();

    } catch (error) {

        console.error(
            "Error al consultar la API:",
            {
                ruta,
                url:
                    `${URL_API}${ruta}`,
                error
            }
        );


        if (
            error instanceof TypeError &&
            error.message === "Failed to fetch"
        ) {
            throw new Error(
                "No fue posible conectar con el servidor."
            );
        }


        throw error;
    }
}


/* =========================================
   SALUD
========================================= */

export function obtenerSalud() {
    return solicitar(
        "/salud"
    );
}


/* =========================================
   PANEL
========================================= */

export function obtenerResumenPanel() {
    return solicitar(
        "/panel/resumen"
    );
}


export function obtenerAnalisisGeneral() {
    return solicitar(
        "/analisis/general"
    );
}


/* =========================================
   MEDIDORES
========================================= */

export function obtenerMedidores() {
    return solicitar(
        "/medidores"
    );
}


export function crearMedidor(
    datos
) {
    return solicitar(
        "/medidores",
        {
            method: "POST",

            body:
                JSON.stringify(
                    datos
                )
        }
    );
}


export function actualizarMedidor(
    medidorId,
    datos
) {
    return solicitar(
        `/medidores/${medidorId}`,
        {
            method: "PUT",

            body:
                JSON.stringify(
                    datos
                )
        }
    );
}


export function eliminarMedidor(
    medidorId
) {
    return solicitar(
        `/medidores/${medidorId}`,
        {
            method: "DELETE"
        }
    );
}


/* =========================================
   LECTURAS
========================================= */

export function obtenerLecturas() {
    return solicitar(
        "/lecturas"
    );
}


export function obtenerLecturasMedidor(
    medidorId
) {
    return solicitar(
        `/lecturas/medidor/${medidorId}`
    );
}


/* =========================================
   ANOMALÍAS
========================================= */

export function obtenerAnomalias() {
    return solicitar(
        "/anomalias"
    );
}


export function cambiarEstadoAnomalia(
    anomaliaId,
    estado
) {
    return solicitar(
        `/anomalias/${anomaliaId}/estado`,
        {
            method: "PATCH",

            body:
                JSON.stringify({
                    estado
                })
        }
    );
}


/* =========================================
   GEOGRAFÍA
========================================= */

function crearParametrosGeograficos(
    latitud,
    longitud,
    radioKm
) {
    return new URLSearchParams({
        latitud:
            String(latitud),

        longitud:
            String(longitud),

        radio_km:
            String(radioKm)
    });
}


export function obtenerRankingZona(
    latitud,
    longitud,
    radioKm = 5
) {
    const parametros =
        crearParametrosGeograficos(
            latitud,
            longitud,
            radioKm
        );


    return solicitar(
        `/geografia/ranking?${parametros.toString()}`
    );
}


export function obtenerPanelZona(
    latitud,
    longitud,
    radioKm = 5
) {
    const parametros =
        crearParametrosGeograficos(
            latitud,
            longitud,
            radioKm
        );


    return solicitar(
        `/geografia/panel?${parametros.toString()}`
    );
}