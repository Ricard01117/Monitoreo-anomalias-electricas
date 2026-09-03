import {
    StrictMode
} from "react";

import {
    createRoot
} from "react-dom/client";

import {
    HashRouter
} from "react-router-dom";

import App
    from "./App.jsx";

import {
    ProveedorTema
} from "./contexto/ContextoTema.jsx";


createRoot(
    document.getElementById("root")
).render(
    <StrictMode>

        <HashRouter>

            <ProveedorTema>

                <App />

            </ProveedorTema>

        </HashRouter>

    </StrictMode>
);