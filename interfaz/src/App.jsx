import {
    useState
} from "react";

import {
    Route,
    Routes
} from "react-router-dom";

import BarraLateral
    from "./componentes/estructura/BarraLateral";

import Encabezado
    from "./componentes/estructura/Encabezado";

import Anomalias
    from "./paginas/Anomalias";

import Configuracion
    from "./paginas/Configuracion";

import Medidores
    from "./paginas/Medidores";

import Monitoreo
    from "./paginas/Monitoreo";

import PanelPrincipal
    from "./paginas/PanelPrincipal";

import "./estilos/global.css";


function App() {

    const [
        menuAbierto,
        setMenuAbierto
    ] = useState(true);


    function alternarMenu() {

        setMenuAbierto(
            (estadoActual) =>
                !estadoActual
        );

    }


    return (

        <div
            className={
                menuAbierto
                    ? "aplicacion"
                    : "aplicacion aplicacion--menu-cerrado"
            }
        >

            <BarraLateral
                menuAbierto={
                    menuAbierto
                }
                onAlternarMenu={
                    alternarMenu
                }
            />


            <div className="contenido">

                <Encabezado />


                <main className="contenido-principal">

                    <Routes>

                        <Route
                            path="/"
                            element={
                                <PanelPrincipal />
                            }
                        />


                        <Route
                            path="/monitoreo"
                            element={
                                <Monitoreo />
                            }
                        />


                        <Route
                            path="/anomalias"
                            element={
                                <Anomalias />
                            }
                        />


                        <Route
                            path="/medidores"
                            element={
                                <Medidores />
                            }
                        />


                        <Route
                            path="/configuracion"
                            element={
                                <Configuracion />
                            }
                        />

                    </Routes>

                </main>

            </div>

        </div>

    );

}


export default App;