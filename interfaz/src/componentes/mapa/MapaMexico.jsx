import MapaLocal from "./MapaLocal";
import { CIUDADES, distanciaKm } from "../../servicios/api";
import { useState } from "react";

import {
    MapPin,
    Search
} from "lucide-react";

import {
    obtenerPanelZona
} from "../../servicios/api";

import "../../estilos/mapa.css";


function MapaMexico({
    onZonaAnalizada
}) {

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

    const buscandoUbicacion = false;

    const [
        analizando,
        setAnalizando
    ] = useState(false);

    const [error, setError] =
        useState("");


    function manejarClicMapa(latitud, longitud) {
        setPunto({lat:latitud,lng:longitud});
        setResultado(null);
        setMedidorSeleccionado(null);
        setError("");
        const cercana = CIUDADES.find(c => distanciaKm(latitud,longitud,c[2],c[3]) < 10);
        setUbicacion({colonia: cercana ? cercana[0] : "Zona seleccionada", municipio:null, estado:cercana?.[1] || null});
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

                <MapaLocal
                    key={punto ? `${punto.lat}:${punto.lng}:${radioKm}` : "mexico"}
                    punto={punto}
                    radioKm={radioKm}
                    ranking={resultado?.ranking || []}
                    seleccionar={manejarClicMapa}
                    seleccionarMedidor={setMedidorSeleccionado}
                    medidorSeleccionado={medidorSeleccionado}
                    cerrarMedidor={()=>setMedidorSeleccionado(null)}
                >
                    {medidorSeleccionado && (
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

                    )}

                </MapaLocal>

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