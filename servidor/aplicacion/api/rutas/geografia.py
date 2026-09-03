from fastapi import (
    APIRouter,
    Depends,
    Query
)

from sqlalchemy.orm import Session

from aplicacion.base_datos.conexion import (
    obtener_base_datos
)

from aplicacion.servicios.geografia import (
    obtener_medidores_cercanos,
    obtener_panel_zona
)


router = APIRouter(
    prefix="/geografia",
    tags=["Geografia"]
)


@router.get("/ranking")
def obtener_ranking_zona(
    latitud: float = Query(
        ...,
        ge=-90,
        le=90
    ),

    longitud: float = Query(
        ...,
        ge=-180,
        le=180
    ),

    radio_km: float = Query(
        5,
        gt=0,
        le=50
    ),

    base_datos: Session = Depends(
        obtener_base_datos
    )
):

    medidores = obtener_medidores_cercanos(
        base_datos,
        latitud,
        longitud,
        radio_km
    )


    return {
        "centro": {
            "latitud":
                latitud,

            "longitud":
                longitud
        },

        "radio_km":
            radio_km,

        "medidores_encontrados":
            len(medidores),

        "lecturas": sum(
            medidor["lecturas"]
            for medidor in medidores
        ),

        "anomalias": sum(
            medidor["anomalias"]
            for medidor in medidores
        ),

        "datos_simulados": any(
            medidor.get(
                "simulado",
                False
            )
            for medidor in medidores
        ),

        "ranking":
            medidores
    }


@router.get("/panel")
def obtener_panel_geografico(
    latitud: float = Query(
        ...,
        ge=-90,
        le=90
    ),

    longitud: float = Query(
        ...,
        ge=-180,
        le=180
    ),

    radio_km: float = Query(
        5,
        gt=0,
        le=50
    ),

    base_datos: Session = Depends(
        obtener_base_datos
    )
):

    return obtener_panel_zona(
        base_datos,
        latitud,
        longitud,
        radio_km
    )