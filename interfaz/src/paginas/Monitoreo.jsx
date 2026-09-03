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
    obtenerLecturas
} from "../servicios/api";


function Monitoreo() {

    const [
        lecturas,
        setLecturas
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
        ultimaActualizacion,
        setUltimaActualizacion
    ] = useState(null);

    const [
        error,
        setError
    ] = useState("");


    useEffect(() => {

        cargar();

    }, []);


    async function cargar(
        esActualizacion = false
    ) {

        try {

            setError("");


            if (
                esActualizacion
            ) {
                setActualizando(true);
            }


            const datos =
                await obtenerLecturas();


            setLecturas(
                datos
            );


            setUltimaActualizacion(
                new Date()
            );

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


    const lecturasOrdenadas =
        useMemo(
            () => {

                return [
                    ...lecturas
                ]
                    .sort(
                        (a, b) =>
                            new Date(
                                b.fecha_hora
                            )
                            -
                            new Date(
                                a.fecha_hora
                            )
                    )
                    .slice(
                        0,
                        50
                    );

            },
            [lecturas]
        );


    const estadisticas =
        useMemo(
            () => {

                if (
                    lecturas.length === 0
                ) {

                    return {
                        promedio: 0,
                        maximo: 0,
                        frecuencia: 0
                    };

                }


                const consumos =
                    lecturas.map(
                        (lectura) =>
                            Number(
                                lectura.consumo
                            ) || 0
                    );


                const frecuencias =
                    lecturas.map(
                        (lectura) =>
                            Number(
                                lectura.frecuencia
                            ) || 0
                    );


                const promedio =
                    consumos.reduce(
                        (total, valor) =>
                            total + valor,
                        0
                    )
                    /
                    consumos.length;


                const frecuencia =
                    frecuencias.reduce(
                        (total, valor) =>
                            total + valor,
                        0
                    )
                    /
                    frecuencias.length;


                return {
                    promedio:
                        promedio.toFixed(2),

                    maximo:
                        Math.max(
                            ...consumos
                        ).toFixed(2),

                    frecuencia:
                        frecuencia.toFixed(2)
                };

            },
            [lecturas]
        );


    return (
        <div>

            <section className="titulo-pagina">

                <div>

                    <h1>
                        Monitoreo
                    </h1>

                    <p>
                        Lecturas eléctricas recientes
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
                        titulo="Monitoreo eléctrico"

                        descripcion="Esta pantalla permite revisar las lecturas eléctricas registradas por los medidores."

                        puntos={[
                            "Lecturas muestra el número de registros recibidos.",
                            "Consumo promedio muestra el comportamiento general.",
                            "Pico máximo permite identificar rápidamente un consumo elevado.",
                            "La tabla muestra consumo, voltaje, corriente y frecuencia de las lecturas más recientes."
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


            <section className="metricas">

                <TarjetaMetrica
                    titulo="Lecturas recibidas"
                    valor={
                        lecturas.length
                    }
                    descripcion="Registros disponibles"
                />


                <TarjetaMetrica
                    titulo="Consumo promedio"
                    valor={
                        estadisticas.promedio
                    }
                    descripcion="Promedio de las lecturas"
                />


                <TarjetaMetrica
                    titulo="Pico máximo"
                    valor={
                        estadisticas.maximo
                    }
                    descripcion="Mayor consumo registrado"
                    tipo="advertencia"
                />


                <TarjetaMetrica
                    titulo="Frecuencia promedio"
                    valor={
                        `${estadisticas.frecuencia} Hz`
                    }
                    descripcion="Promedio registrado"
                />

            </section>


            {error && (

                <div className="mensaje-actualizacion-error">
                    {error}
                </div>

            )}


            <article className="bloque">

                <div className="bloque__titulo">

                    <div>

                        <h3>
                            Últimas lecturas
                        </h3>

                        <p>
                            Se muestran las 50 lecturas más recientes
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
                                    <th>Medidor</th>
                                    <th>Fecha y hora</th>
                                    <th>Consumo</th>
                                    <th>Voltaje</th>
                                    <th>Corriente</th>
                                    <th>Frecuencia</th>
                                </tr>

                            </thead>


                            <tbody>

                                {lecturasOrdenadas.map(
                                    (lectura) => (

                                        <tr
                                            key={
                                                lectura.id
                                            }
                                        >

                                            <td>

                                                <strong>
                                                    MED-
                                                    {
                                                        String(
                                                            lectura.medidor_id
                                                        ).padStart(
                                                            3,
                                                            "0"
                                                        )
                                                    }
                                                </strong>

                                            </td>


                                            <td>
                                                {
                                                    new Date(
                                                        lectura.fecha_hora
                                                    )
                                                        .toLocaleString(
                                                            "es-MX"
                                                        )
                                                }
                                            </td>


                                            <td>
                                                <strong>
                                                    {
                                                        Number(
                                                            lectura.consumo
                                                        ).toFixed(2)
                                                    }
                                                </strong>
                                            </td>


                                            <td>
                                                {
                                                    lectura.voltaje
                                                } V
                                            </td>


                                            <td>
                                                {
                                                    lectura.corriente
                                                } A
                                            </td>


                                            <td>
                                                {
                                                    lectura.frecuencia
                                                } Hz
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


export default Monitoreo;