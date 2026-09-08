import {
    useEffect,
    useState
} from "react";

import {
    obtenerSalud
} from "../servicios/api";

import "../estilos/pantalla-arranque.css";


function PantallaArranque({
    onServidorListo
}) {

    const [
        mensaje,
        setMensaje
    ] = useState(
        "Estableciendo conexión con el servidor..."
    );


    useEffect(() => {

        let cancelado = false;

        const tiempoInicial =
            Date.now();


        async function esperar(
            milisegundos
        ) {
            return new Promise(
                (resolver) =>
                    setTimeout(
                        resolver,
                        milisegundos
                    )
            );
        }


        async function comprobarServidor() {

            while (!cancelado) {

                try {

                    setMensaje(
                        "Encendiendo el servidor..."
                    );


                    await obtenerSalud();


                    if (cancelado) {
                        return;
                    }


                    setMensaje(
                        "Servidor listo. Iniciando sistema..."
                    );


                    /*
                     * La ventana permanece al menos
                     * 2 segundos para que el mensaje
                     * sea visible incluso si Render
                     * ya estaba encendido.
                     */

                    const transcurrido =
                        Date.now()
                        - tiempoInicial;

                    const restante =
                        Math.max(
                            0,
                            2000 - transcurrido
                        );


                    await esperar(
                        restante + 600
                    );


                    if (!cancelado) {

                        onServidorListo();

                    }


                    return;

                } catch {

                    if (cancelado) {
                        return;
                    }


                    setMensaje(
                        "El servidor se está activando. Esto puede tardar unos segundos..."
                    );


                    await esperar(
                        3000
                    );

                }

            }

        }


        comprobarServidor();


        return () => {

            cancelado = true;

        };

    }, [
        onServidorListo
    ]);


    return (

        <div className="arranque">

            <div className="arranque__rayos arranque__rayos--izquierda">
                ⚡
            </div>

            <div className="arranque__rayos arranque__rayos--derecha">
                ⚡
            </div>


            <div className="arranque__tarjeta">

                <div className="arranque__icono">

                    <svg
                        viewBox="0 0 64 64"
                        aria-hidden="true"
                    >

                        <path
                            d="
                                M36 3
                                L14 35
                                H29
                                L24 61
                                L50 27
                                H35
                                Z
                            "
                        />

                    </svg>

                </div>


                <div className="arranque__marca">

                    SISTEMA DE ANOMALÍAS
                    <span>
                        ELÉCTRICAS
                    </span>

                </div>


                <div className="arranque__linea" />


                <p className="arranque__etiqueta">
                    INICIALIZANDO PLATAFORMA
                </p>


                <h1 className="arranque__titulo">

                    <span className="arranque__resaltado">
                        ESPERA UNOS SEGUNDOS
                    </span>

                </h1>


                <p className="arranque__descripcion">

                    Nuestro servidor puede encontrarse
                    temporalmente en reposo.

                    <br />

                    En este momento estamos

                    {" "}

                    <strong className="arranque__resaltado arranque__resaltado--servidor">
                        ENCENDIENDO EL SERVIDOR
                    </strong>

                    {" "}

                    para cargar toda la información
                    del sistema.

                </p>


                <div className="arranque__estado">

                    <div className="arranque__pulso" />

                    <span>
                        {mensaje}
                    </span>

                </div>


                <div className="arranque__carga">

                    <div className="arranque__carga-linea" />

                </div>


                <p className="arranque__nota">
                    La plataforma continuará automáticamente
                    cuando el servidor esté disponible.
                </p>

            </div>

        </div>

    );

}


export default PantallaArranque;