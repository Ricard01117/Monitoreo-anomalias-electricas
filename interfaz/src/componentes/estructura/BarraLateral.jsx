import {
    Activity,
    Gauge,
    LayoutDashboard,
    Menu,
    Settings,
    TriangleAlert
} from "lucide-react";

import {
    NavLink
} from "react-router-dom";


const opciones = [
    {
        ruta: "/",
        texto: "Panel",
        icono: LayoutDashboard
    },
    {
        ruta: "/monitoreo",
        texto: "Monitoreo",
        icono: Activity
    },
    {
        ruta: "/anomalias",
        texto: "Anomalías",
        icono: TriangleAlert
    },
    {
        ruta: "/medidores",
        texto: "Medidores",
        icono: Gauge
    },
    {
        ruta: "/configuracion",
        texto: "Configuración",
        icono: Settings
    }
];


function BarraLateral({
    menuAbierto,
    onAlternarMenu
}) {

    return (
        <aside className="barra-lateral">

            {/* CABECERA DEL MENÚ */}

            <div className="barra-lateral__cabecera">

                {menuAbierto && (

                    <div className="barra-lateral__marca">

                        <div className="marca-icono">

                            <Activity
                                size={23}
                            />

                        </div>


                        <div className="marca-texto">

                            <strong>
                                Monitoreo
                            </strong>

                            <span>
                                Eléctrico
                            </span>

                        </div>

                    </div>

                )}


                <button
                    className="barra-lateral__boton-menu"
                    type="button"

                    onClick={
                        onAlternarMenu
                    }

                    title={
                        menuAbierto
                            ? "Ocultar menú"
                            : "Mostrar menú"
                    }

                    aria-label={
                        menuAbierto
                            ? "Ocultar menú"
                            : "Mostrar menú"
                    }
                >

                    <Menu
                        size={23}
                    />

                </button>

            </div>


            {/* NAVEGACIÓN */}

            {menuAbierto && (

                <nav className="barra-lateral__navegacion">

                    {
                        opciones.map(
                            ({
                                ruta,
                                texto,
                                icono: Icono
                            }) => (

                                <NavLink
                                    key={ruta}
                                    to={ruta}

                                    end={
                                        ruta === "/"
                                    }

                                    className={({
                                        isActive
                                    }) =>
                                        isActive
                                            ? "navegacion-enlace navegacion-enlace--activo"
                                            : "navegacion-enlace"
                                    }
                                >

                                    <Icono
                                        size={19}
                                    />


                                    <span>
                                        {texto}
                                    </span>

                                </NavLink>

                            )
                        )
                    }

                </nav>

            )}


            {/* ESTADO */}

            {menuAbierto && (

                <div className="barra-lateral__estado">

                    <span className="estado-punto" />

                    Sistema conectado

                </div>

            )}

        </aside>
    );
}


export default BarraLateral;