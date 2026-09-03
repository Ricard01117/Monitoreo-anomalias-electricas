import {
    GoogleMap,
    InfoWindowF,
    MarkerF,
    useJsApiLoader
} from "@react-google-maps/api";

import { useState } from "react";

import {
    MapPin,
    Search
} from "lucide-react";

import {
    obtenerPanelZona
} from "../../servicios/api";

import "../../estilos/mapa.css";


const centroMexico = {
    lat: 23.6345,
    lng: -102.5528
};


const limitesMexico = {
    north: 32.75,
    south: 14.40,
    west: -118.50,
    east: -86.70
};


const estiloMapa = {
    width: "100%",
    height: "500px"
};


function obtenerComponente(
    componentes,
    tipos
) {
    const componente = componentes.find(
        (elemento) =>
            tipos.some(
                (tipo) =>
                    elemento.types.includes(tipo)
            )
    );

    return componente
        ? componente.long_name
        : null;
}


function MapaMexico({
    onZonaAnalizada
}) {

    const [mapa, setMapa] =
        useState(null);

    const [punto, setPunto] =
        useState(null);

    const [ubicacion, setUbicacion] =
        useState(null);

    const [radioKm, setRadioKm] =
        useState(5);

    const [resultado, setResultado] =
        useState(null);

    const [
        medidorSeleccionado,
        setMedidorSeleccionado
    ] = useState(null);

    const [
        buscandoUbicacion,
        setBuscandoUbicacion
    ] = useState(false);

    const [
        analizando,
        setAnalizando
    ] = useState(false);

    const [error, setError] =
        useState("");


    const {
        isLoaded,
        loadError
    } = useJsApiLoader({
        id: "google-map-script",

        googleMapsApiKey:
            import.meta.env
                .VITE_GOOGLE_MAPS_API_KEY
    });


    const opcionesMapa = {
        restriction: {
            latLngBounds:
                limitesMexico,

            strictBounds:
                true
        },

        minZoom: 5,
        maxZoom: 18,

        mapTypeControl: false,
        streetViewControl: false,
        rotateControl: false,

        fullscreenControl: true,
        zoomControl: true,

        clickableIcons: false,

        gestureHandling: "greedy"
    };


    function crearLimitesRadio(
        centro,
        radio
    ) {

        if (
            !window.google
            ||
            !centro
        ) {
            return null;
        }


        const limites =
            new window.google.maps.LatLngBounds();


        const diferenciaLatitud =
            radio / 111;


        const coseno =
            Math.cos(
                centro.lat
                * Math.PI
                / 180
            );


        const diferenciaLongitud =
            radio
            /
            (
                111
                * Math.max(
                    0.2,
                    Math.abs(coseno)
                )
            );


        limites.extend({
            lat:
                centro.lat
                + diferenciaLatitud,

            lng:
                centro.lng
                + diferenciaLongitud
        });


        limites.extend({
            lat:
                centro.lat
                - diferenciaLatitud,

            lng:
                centro.lng
                - diferenciaLongitud
        });


        return limites;
    }


    function ajustarMapaAlRadio(
        centro,
        radio
    ) {

        if (
            !mapa
            ||
            !centro
        ) {
            return;
        }


        const limites =
            crearLimitesRadio(
                centro,
                radio
            );


        if (!limites) {
            return;
        }


        mapa.fitBounds(
            limites,
            55
        );
    }


    function ajustarMapaResultados(
        datos
    ) {

        if (
            !mapa
            ||
            !punto
            ||
            !window.google
        ) {
            return;
        }


        const radioResultado =
            Number(
                datos.radio_km
                || radioKm
            );


        const limites =
            crearLimitesRadio(
                punto,
                radioResultado
            );


        if (!limites) {
            return;
        }


        datos.ranking.forEach(
            (medidor) => {

                limites.extend({
                    lat: Number(
                        medidor.latitud
                    ),

                    lng: Number(
                        medidor.longitud
                    )
                });

            }
        );


        mapa.fitBounds(
            limites,
            55
        );
    }


    async function identificarUbicacion(
        latitud,
        longitud
    ) {

        setBuscandoUbicacion(
            true
        );


        try {

            const geocoder =
                new window.google.maps.Geocoder();


            const respuesta =
                await geocoder.geocode({
                    location: {
                        lat: latitud,
                        lng: longitud
                    }
                });


            const direccion =
                respuesta.results[0];


            if (!direccion) {

                setUbicacion({
                    colonia:
                        "Zona seleccionada",

                    municipio:
                        null,

                    estado:
                        null
                });

                return;
            }


            const componentes =
                direccion.address_components;


            const colonia =
                obtenerComponente(
                    componentes,
                    [
                        "neighborhood",
                        "sublocality_level_1",
                        "sublocality_level_2",
                        "sublocality"
                    ]
                );


            const municipio =
                obtenerComponente(
                    componentes,
                    [
                        "locality",
                        "administrative_area_level_2"
                    ]
                );


            const estado =
                obtenerComponente(
                    componentes,
                    [
                        "administrative_area_level_1"
                    ]
                );


            setUbicacion({
                colonia,
                municipio,
                estado,

                direccion:
                    direccion.formatted_address
            });

        } catch (
            errorGeocodificacion
        ) {

            console.error(
                errorGeocodificacion
            );


            setUbicacion({
                colonia:
                    "Ubicación seleccionada",

                municipio:
                    null,

                estado:
                    null
            });

        } finally {

            setBuscandoUbicacion(
                false
            );

        }
    }


    async function manejarClicMapa(
        evento
    ) {

        if (!evento.latLng) {
            return;
        }


        const latitud =
            evento.latLng.lat();


        const longitud =
            evento.latLng.lng();


        const nuevoPunto = {
            lat: latitud,
            lng: longitud
        };


        setPunto(
            nuevoPunto
        );


        setResultado(
            null
        );


        setMedidorSeleccionado(
            null
        );


        setError(
            ""
        );


        setUbicacion(
            null
        );


        setTimeout(
            () => {

                ajustarMapaAlRadio(
                    nuevoPunto,
                    radioKm
                );

            },
            100
        );


        await identificarUbicacion(
            latitud,
            longitud
        );
    }


    function cambiarRadio(
        evento
    ) {

        const nuevoRadio =
            Number(
                evento.target.value
            );


        setRadioKm(
            nuevoRadio
        );


        setMedidorSeleccionado(
            null
        );


        /*
            No borramos el resultado anterior
            hasta presionar Analizar.

            Así no desaparece el Dashboard
            mientras se selecciona otro radio.
        */


        if (punto) {

            setTimeout(
                () => {

                    ajustarMapaAlRadio(
                        punto,
                        nuevoRadio
                    );

                },
                100
            );

        }
    }


    async function analizarZona() {

        if (!punto) {
            return;
        }


        setAnalizando(
            true
        );


        setError(
            ""
        );


        setMedidorSeleccionado(
            null
        );


        try {

            const datos =
                await obtenerPanelZona(
                    punto.lat,
                    punto.lng,
                    radioKm
                );


            setResultado(
                datos
            );


            if (onZonaAnalizada) {

                onZonaAnalizada(
                    datos
                );

            }


            setTimeout(
                () => {

                    ajustarMapaResultados(
                        datos
                    );

                },
                150
            );

        } catch (
            errorAnalisis
        ) {

            console.error(
                errorAnalisis
            );


            setError(
                errorAnalisis.message
            );

        } finally {

            setAnalizando(
                false
            );

        }
    }


    function calcularPorcentaje(
        consumo
    ) {

        if (
            !resultado
            ||
            resultado.ranking.length === 0
        ) {
            return 0;
        }


        const consumoMaximo =
            resultado
                .ranking[0]
                .consumo_promedio;


        if (!consumoMaximo) {
            return 0;
        }


        return (
            consumo
            /
            consumoMaximo
        ) * 100;
    }


    if (loadError) {

        return (
            <section
                className="
                    mapa-estado
                    mapa-estado--error
                "
            >
                No fue posible cargar Google Maps.
            </section>
        );
    }


    if (!isLoaded) {

        return (
            <section
                className="mapa-estado"
            >
                Cargando mapa de México...
            </section>
        );
    }


    return (
        <section
            className="mapa-principal"
        >

            <div
                className="
                    mapa-principal__encabezado
                "
            >

                <div>

                    <h1>
                        Monitoreo eléctrico de México
                    </h1>

                    <p>
                        Selecciona una zona para analizar
                        sus medidores y consumo eléctrico.
                    </p>

                </div>


                <span
                    className="mapa-etiqueta"
                >
                    México
                </span>

            </div>


            <div
                className="mapa-contenedor"
            >

                <GoogleMap
                    mapContainerStyle={
                        estiloMapa
                    }

                    center={
                        punto
                            ? punto
                            : centroMexico
                    }

                    zoom={5}

                    options={
                        opcionesMapa
                    }

                    onLoad={
                        (instanciaMapa) => {

                            setMapa(
                                instanciaMapa
                            );

                        }
                    }

                    onUnmount={() => {

                        setMapa(
                            null
                        );

                    }}

                    onClick={
                        manejarClicMapa
                    }
                >

                    {punto && (

                        <MarkerF
                            position={
                                punto
                            }

                            title={
                                "Zona seleccionada"
                            }
                        />

                    )}


                    {resultado?.ranking?.map(
                        (
                            medidor,
                            indice
                        ) => (

                            <MarkerF
                                key={
                                    medidor.id
                                }

                                position={{
                                    lat:
                                        Number(
                                            medidor.latitud
                                        ),

                                    lng:
                                        Number(
                                            medidor.longitud
                                        )
                                }}

                                label={{
                                    text:
                                        String(
                                            indice + 1
                                        )
                                }}

                                title={
                                    medidor.codigo
                                }

                                onClick={() => {

                                    setMedidorSeleccionado(
                                        medidor
                                    );

                                }}
                            />

                        )
                    )}


                    {medidorSeleccionado && (

                        <InfoWindowF
                            position={{
                                lat:
                                    Number(
                                        medidorSeleccionado
                                            .latitud
                                    ),

                                lng:
                                    Number(
                                        medidorSeleccionado
                                            .longitud
                                    )
                            }}

                            onCloseClick={() => {

                                setMedidorSeleccionado(
                                    null
                                );

                            }}
                        >

                            <div
                                className="info-medidor"
                            >

                                <strong>
                                    {
                                        medidorSeleccionado
                                            .codigo
                                    }
                                </strong>


                                <span>
                                    {
                                        medidorSeleccionado
                                            .nombre
                                    }
                                </span>


                                <hr />


                                <p>
                                    Consumo promedio:{" "}

                                    <b>
                                        {
                                            medidorSeleccionado
                                                .consumo_promedio
                                        }
                                    </b>
                                </p>


                                <p>
                                    Porcentaje:{" "}

                                    <b>
                                        {
                                            calcularPorcentaje(
                                                medidorSeleccionado
                                                    .consumo_promedio
                                            ).toFixed(1)
                                        } %
                                    </b>
                                </p>


                                <p>
                                    Lecturas:{" "}

                                    <b>
                                        {
                                            medidorSeleccionado
                                                .lecturas
                                        }
                                    </b>
                                </p>


                                <p>
                                    Anomalías:{" "}

                                    <b>
                                        {
                                            medidorSeleccionado
                                                .anomalias
                                        }
                                    </b>
                                </p>


                                <p>
                                    Distancia:{" "}

                                    <b>
                                        {
                                            medidorSeleccionado
                                                .distancia_km
                                        } km
                                    </b>
                                </p>


                                {
                                    medidorSeleccionado
                                        .simulado
                                    && (

                                        <small>
                                            Datos sintéticos
                                            de demostración
                                        </small>

                                    )
                                }

                            </div>

                        </InfoWindowF>

                    )}

                </GoogleMap>

            </div>


            {!punto && (

                <div
                    className="mapa-instruccion"
                >

                    <MapPin
                        size={18}
                    />

                    Haz clic en cualquier punto de México
                    para seleccionar una zona.

                </div>

            )}


            {punto && (

                <section
                    className="zona-seleccionada"
                >

                    <div
                        className="
                            zona-seleccionada__informacion
                        "
                    >

                        <div>

                            <span
                                className="zona-etiqueta"
                            >
                                Zona seleccionada
                            </span>


                            <h3>

                                {
                                    buscandoUbicacion
                                        ? "Identificando ubicación..."
                                        : (
                                            ubicacion?.colonia
                                            ||
                                            ubicacion?.municipio
                                            ||
                                            "Ubicación seleccionada"
                                        )
                                }

                            </h3>


                            {ubicacion && (

                                <p>

                                    {
                                        [
                                            ubicacion.colonia,
                                            ubicacion.municipio,
                                            ubicacion.estado
                                        ]
                                            .filter(Boolean)
                                            .join(", ")
                                    }

                                </p>

                            )}

                        </div>


                        <div
                            className="coordenadas"
                        >

                            <div>

                                <span>
                                    Latitud
                                </span>

                                <strong>
                                    {
                                        punto
                                            .lat
                                            .toFixed(6)
                                    }
                                </strong>

                            </div>


                            <div>

                                <span>
                                    Longitud
                                </span>

                                <strong>
                                    {
                                        punto
                                            .lng
                                            .toFixed(6)
                                    }
                                </strong>

                            </div>

                        </div>

                    </div>


                    <div
                        className="
                            zona-seleccionada__acciones
                        "
                    >

                        <label
                            className="selector-radio"
                        >

                            <span>
                                Radio de análisis
                            </span>


                            <select
                                value={
                                    radioKm
                                }

                                onChange={
                                    cambiarRadio
                                }
                            >

                                <option value={1}>
                                    1 km
                                </option>

                                <option value={5}>
                                    5 km
                                </option>

                                <option value={10}>
                                    10 km
                                </option>

                                <option value={20}>
                                    20 km
                                </option>

                            </select>

                        </label>


                        <button
                            className="
                                boton
                                boton-analizar
                            "

                            type="button"

                            disabled={
                                analizando
                            }

                            onClick={
                                analizarZona
                            }
                        >

                            <Search
                                size={18}
                            />

                            {
                                analizando
                                    ? "Analizando..."
                                    : `Analizar ${radioKm} km`
                            }

                        </button>

                    </div>

                </section>

            )}


            {error && (

                <div
                    className="mapa-mensaje-error"
                >
                    {error}
                </div>

            )}


            {resultado && (

                <section
                    className="resultado-zona"
                >

                    {resultado.datos_simulados && (

                        <div
                            className="
                                aviso-datos-sinteticos
                            "
                        >
                            Datos sintéticos generados
                            automáticamente para esta ubicación.
                        </div>

                    )}


                    <div
                        className="
                            resultado-zona__metricas
                        "
                    >

                        <div>

                            <span>
                                Medidores
                            </span>

                            <strong>
                                {
                                    resultado
                                        .medidores_encontrados
                                }
                            </strong>

                        </div>


                        <div>

                            <span>
                                Lecturas
                            </span>

                            <strong>
                                {
                                    resultado.lecturas
                                }
                            </strong>

                        </div>


                        <div>

                            <span>
                                Anomalías
                            </span>

                            <strong>
                                {
                                    resultado.anomalias
                                }
                            </strong>

                        </div>


                        <div>

                            <span>
                                Radio analizado
                            </span>

                            <strong>
                                {
                                    resultado.radio_km
                                } km
                            </strong>

                        </div>

                    </div>


                    <div
                        className="ranking-zona"
                    >

                        <div
                            className="
                                ranking-zona__titulo
                            "
                        >

                            <h3>
                                Medidores con mayor consumo
                            </h3>

                            <p>
                                Ordenados de mayor a menor
                                consumo promedio.
                            </p>

                        </div>


                        {
                            resultado
                                .ranking
                                .length > 0
                            && (

                                <div
                                    className="
                                        alerta-alto-consumo
                                    "
                                >

                                    <div
                                        className="
                                            alerta-alto-consumo__contenido
                                        "
                                    >

                                        <span
                                            className="
                                                alerta-alto-consumo__etiqueta
                                            "
                                        >
                                            Alto consumo
                                        </span>


                                        <strong>
                                            {
                                                resultado
                                                    .ranking[0]
                                                    .codigo
                                            }
                                        </strong>


                                        <p>
                                            Medidor con mayor consumo
                                            promedio dentro de la zona.
                                        </p>

                                    </div>


                                    <div
                                        className="
                                            alerta-alto-consumo__valor
                                        "
                                    >

                                        <strong>
                                            {
                                                resultado
                                                    .ranking[0]
                                                    .consumo_promedio
                                            }
                                        </strong>


                                        <span>
                                            100 % del máximo
                                        </span>

                                    </div>

                                </div>

                            )
                        }


                        {
                            resultado
                                .ranking
                                .length === 0
                            ? (

                                <div
                                    className="ranking-vacio"
                                >
                                    No existen medidores
                                    en esta zona.
                                </div>

                            )
                            : (

                                <div
                                    className="
                                        tabla-contenedor
                                    "
                                >

                                    <table
                                        className="tabla"
                                    >

                                        <thead>

                                            <tr>

                                                <th>
                                                    #
                                                </th>

                                                <th>
                                                    Medidor
                                                </th>

                                                <th>
                                                    Zona
                                                </th>

                                                <th>
                                                    Distancia
                                                </th>

                                                <th>
                                                    Consumo promedio
                                                </th>

                                                <th>
                                                    Porcentaje
                                                </th>

                                                <th>
                                                    Lecturas
                                                </th>

                                                <th>
                                                    Anomalías
                                                </th>

                                            </tr>

                                        </thead>


                                        <tbody>

                                            {
                                                resultado
                                                    .ranking
                                                    .map(
                                                        (
                                                            medidor,
                                                            indice
                                                        ) => (

                                                            <tr
                                                                key={
                                                                    medidor.id
                                                                }

                                                                className={
                                                                    indice === 0
                                                                        ? "fila-medidor fila-medidor--alto-consumo"
                                                                        : "fila-medidor"
                                                                }

                                                                onClick={() => {

                                                                    setMedidorSeleccionado(
                                                                        medidor
                                                                    );

                                                                }}
                                                            >

                                                                <td>
                                                                    {
                                                                        indice + 1
                                                                    }
                                                                </td>


                                                                <td>

                                                                    <strong>
                                                                        {
                                                                            medidor.codigo
                                                                        }
                                                                    </strong>

                                                                </td>


                                                                <td>
                                                                    {
                                                                        medidor.colonia
                                                                        ||
                                                                        "Zona simulada"
                                                                    }
                                                                </td>


                                                                <td>
                                                                    {
                                                                        medidor.distancia_km
                                                                    } km
                                                                </td>


                                                                <td>
                                                                    {
                                                                        medidor.consumo_promedio
                                                                    }
                                                                </td>


                                                                <td>

                                                                    <span
                                                                        className={
                                                                            indice === 0
                                                                                ? "porcentaje-consumo porcentaje-consumo--alto"
                                                                                : "porcentaje-consumo"
                                                                        }
                                                                    >
                                                                        {
                                                                            calcularPorcentaje(
                                                                                medidor
                                                                                    .consumo_promedio
                                                                            ).toFixed(1)
                                                                        } %
                                                                    </span>

                                                                </td>


                                                                <td>
                                                                    {
                                                                        medidor.lecturas
                                                                    }
                                                                </td>


                                                                <td>
                                                                    {
                                                                        medidor.anomalias
                                                                    }
                                                                </td>

                                                            </tr>

                                                        )
                                                    )
                                            }

                                        </tbody>

                                    </table>

                                </div>

                            )
                        }

                    </div>

                </section>

            )}

        </section>
    );
}


export default MapaMexico;