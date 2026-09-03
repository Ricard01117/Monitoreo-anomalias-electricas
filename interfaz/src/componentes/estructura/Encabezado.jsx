import {
    Bell,
    Moon,
    Palette,
    Sun,
    Zap
} from "lucide-react";

import {
    usarTema
} from "../../contexto/ContextoTema";


function Encabezado() {
    const {
        tema,
        setTema
    } = usarTema();


    const fecha = new Intl.DateTimeFormat(
        "es-MX",
        {
            dateStyle: "long"
        }
    ).format(
        new Date()
    );


    function cambiarTema() {
        if (tema === "claro") {
            setTema("oscuro");
            return;
        }

        if (tema === "oscuro") {
            setTema("fluorescente");
            return;
        }

        setTema("claro");
    }


    function obtenerIconoTema() {
        if (tema === "claro") {
            return <Sun size={18} />;
        }

        if (tema === "oscuro") {
            return <Moon size={18} />;
        }

        return <Zap size={18} />;
    }


    function obtenerNombreTema() {
        if (tema === "claro") {
            return "Claro";
        }

        if (tema === "oscuro") {
            return "Oscuro";
        }

        return "Fluorescente";
    }


    return (
        <header className="encabezado">

            <div className="encabezado__fecha">
                {fecha}
            </div>


            <div className="encabezado__acciones">

                <button
                    className="boton-tema"
                    type="button"
                    onClick={cambiarTema}
                    title="Cambiar tema"
                >
                    <Palette size={18} />

                    <span>
                        {obtenerNombreTema()}
                    </span>

                    {obtenerIconoTema()}
                </button>


                <button
                    className="boton-icono"
                    type="button"
                    aria-label="Alertas"
                    title="Alertas"
                >
                    <Bell size={20} />
                </button>

            </div>

        </header>
    );
}


export default Encabezado;