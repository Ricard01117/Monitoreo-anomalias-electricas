from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from aplicacion.base_datos.conexion import obtener_base_datos

from aplicacion.esquemas.anomalia import (
    AnomaliaEstadoActualizar,
    AnomaliaRespuesta
)

from aplicacion.servicios.anomalia import (
    actualizar_estado_anomalia,
    listar_anomalias,
    listar_anomalias_medidor,
    obtener_anomalia
)


router = APIRouter(
    prefix="/anomalias",
    tags=["Anomalias"]
)


@router.get(
    "",
    response_model=list[AnomaliaRespuesta]
)
def obtener_anomalias(
    base_datos: Session = Depends(obtener_base_datos)
):
    return listar_anomalias(
        base_datos
    )


@router.get(
    "/{anomalia_id}",
    response_model=AnomaliaRespuesta
)
def obtener_anomalia_por_id(
    anomalia_id: int,
    base_datos: Session = Depends(obtener_base_datos)
):
    anomalia = obtener_anomalia(
        base_datos,
        anomalia_id
    )

    if anomalia is None:
        raise HTTPException(
            status_code=404,
            detail="Anomalía no encontrada"
        )

    return anomalia


@router.get(
    "/medidor/{medidor_id}",
    response_model=list[AnomaliaRespuesta]
)
def obtener_anomalias_por_medidor(
    medidor_id: int,
    base_datos: Session = Depends(obtener_base_datos)
):
    return listar_anomalias_medidor(
        base_datos,
        medidor_id
    )


@router.patch(
    "/{anomalia_id}/estado",
    response_model=AnomaliaRespuesta
)
def cambiar_estado_anomalia(
    anomalia_id: int,
    datos: AnomaliaEstadoActualizar,
    base_datos: Session = Depends(obtener_base_datos)
):
    estados_validos = {
        "pendiente",
        "revisada",
        "cerrada"
    }

    if datos.estado not in estados_validos:
        raise HTTPException(
            status_code=400,
            detail="Estado inválido. Use pendiente, revisada o cerrada."
        )

    anomalia = obtener_anomalia(
        base_datos,
        anomalia_id
    )

    if anomalia is None:
        raise HTTPException(
            status_code=404,
            detail="Anomalía no encontrada"
        )

    return actualizar_estado_anomalia(
        base_datos,
        anomalia,
        datos.estado
    )