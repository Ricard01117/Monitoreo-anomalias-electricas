import {
    useState
} from "react";

import {
    CircleHelp,
    Volume2,
    Square,
    X
} from "lucide-react";


function AyudaVoz({
    titulo,
    descripcion,
    puntos = []
}) {

    const [abierto, setAbierto] =
        useState(false);

    const [hablando, setHablando] =
        useState(false);


    function hablar() {

        if (
            !("speechSynthesis" in window)
        ) {
            return;
        }


        window.speechSynthesis.cancel();


        const texto = [
            titulo,
            descripcion,
            ...puntos
        ].join(". ");


        const mensaje =
            new SpeechSynthesisUtterance(
                texto
            );


        mensaje.lang = "es-MX";
        mensaje.rate = 0.95;
        mensaje.pitch = 1;


        const voces =
            window.speechSynthesis
                .getVoices();


        const vozEspanol =
            voces.find(
                (voz) =>
                    voz.lang
                        .toLowerCase()
                        .includes("es-mx")
            )
            ||
            voces.find(
                (voz) =>
                    voz.lang
                        .toLowerCase()
                        .startsWith("es")
            );


        if (vozEspanol) {
            mensaje.voice =
                vozEspanol;
        }


        mensaje.onstart = () => {
            setHablando(true);
        };


        mensaje.onend = () => {
            setHablando(false);
        };


        mensaje.onerror = () => {
            setHablando(false);
        };


        window.speechSynthesis.speak(
            mensaje
        );
    }


    function detener() {

        window.speechSynthesis.cancel();

        setHablando(false);
    }


    function cerrar() {

        detener();

        setAbierto(false);
    }


    return (
        <div className="ayuda-voz">

            <button
                className="
                    boton
                    boton--secundario
                    boton-ayuda
                "
                type="button"

                onClick={() =>
                    setAbierto(
                        !abierto
                    )
                }
            >

                <CircleHelp size={17} />

                Ayuda

            </button>


            {abierto && (

                <div className="panel-ayuda">

                    <div className="panel-ayuda__encabezado">

                        <div>

                            <span>
                                Guía rápida
                            </span>

                            <h3>
                                {titulo}
                            </h3>

                        </div>


                        <button
                            className="panel-ayuda__cerrar"
                            type="button"
                            onClick={cerrar}
                        >

                            <X size={18} />

                        </button>

                    </div>


                    <p>
                        {descripcion}
                    </p>


                    {puntos.length > 0 && (

                        <ul>

                            {puntos.map(
                                (
                                    punto,
                                    indice
                                ) => (

                                    <li
                                        key={
                                            indice
                                        }
                                    >
                                        {punto}
                                    </li>

                                )
                            )}

                        </ul>

                    )}


                    <div className="panel-ayuda__acciones">

                        {!hablando ? (

                            <button
                                className="boton"
                                type="button"
                                onClick={hablar}
                            >

                                <Volume2 size={17} />

                                Escuchar explicación

                            </button>

                        ) : (

                            <button
                                className="
                                    boton
                                    boton--secundario
                                "
                                type="button"
                                onClick={detener}
                            >

                                <Square size={15} />

                                Detener

                            </button>

                        )}

                    </div>

                </div>

            )}

        </div>
    );
}


export default AyudaVoz;