from fastapi import FastAPI

from fastapi.middleware.cors import (
    CORSMiddleware
)

from aplicacion.api.rutas.analisis import (
    router as analisis_router
)

from aplicacion.api.rutas.anomalias import (
    router as anomalias_router
)

from aplicacion.api.rutas.geografia import (
    router as geografia_router
)

from aplicacion.api.rutas.lecturas import (
    router as lecturas_router
)

from aplicacion.api.rutas.medidores import (
    router as medidores_router
)

from aplicacion.api.rutas.panel import (
    router as panel_router
)

from aplicacion.api.rutas.salud import (
    router as salud_router
)

from aplicacion.base_datos.conexion import (
    Base,
    motor
)

from aplicacion.modelos.anomalia import (
    Anomalia
)

from aplicacion.modelos.lectura import (
    Lectura
)

from aplicacion.modelos.medidor import (
    Medidor
)


Base.metadata.create_all(
    bind=motor
)


app = FastAPI(
    title=(
        "Monitoreo de "
        "Anomalías Eléctricas"
    ),

    description=(
        "API para monitoreo, "
        "análisis y detección "
        "de anomalías eléctricas."
    ),

    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://ricard01117.github.io"
    ],

    allow_credentials=True,

    allow_methods=[
        "*"
    ],

    allow_headers=[
        "*"
    ]
)


app.include_router(
    salud_router,
    prefix="/api"
)

app.include_router(
    medidores_router,
    prefix="/api"
)

app.include_router(
    lecturas_router,
    prefix="/api"
)

app.include_router(
    anomalias_router,
    prefix="/api"
)

app.include_router(
    panel_router,
    prefix="/api"
)

app.include_router(
    analisis_router,
    prefix="/api"
)

app.include_router(
    geografia_router,
    prefix="/api"
)


@app.get("/")
def inicio():

    return {
        "nombre": (
            "Monitoreo de "
            "Anomalías Eléctricas"
        ),

        "estado": "activo"
    }