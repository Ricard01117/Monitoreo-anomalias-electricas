from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status
)
from sqlalchemy.orm import Session

from aplicacion.base_datos.conexion import obtener_base_datos

from aplicacion.esquemas.lectura import (
    LecturaCrear,
    LecturaRespuesta
)

from aplicacion.servicios.deteccion_anomalias import analizar_lectura

from aplicacion.servicios.lectura import (
    crear_lectura,
    listar_lecturas,
    listar_lecturas_medidor,
    obtener_lectura
)

from aplicacion.servicios.medidor import obtener_medidor


router = APIRouter(
    prefix="/lecturas",
    tags=["Lecturas"]
)


@router.get(
    "",
    response_model=list[LecturaRespuesta]
)
def obtener_lecturas(
    base_datos: Session = Depends(obtener_base_datos)
):
    return listar_lecturas(base_datos)


@router.get(
    "/{lectura_id}",
    response_model=LecturaRespuesta
)
def obtener_lectura_por_id(
    lectura_id: int,
    base_datos: Session = Depends(obtener_base_datos)
):
    lectura = obtener_lectura(
        base_datos,
        lectura_id
    )

    if lectura is None:
        raise HTTPException(
            status_code=404,
            detail="Lectura no encontrada"
        )

    return lectura


@router.get(
    "/medidor/{medidor_id}",
    response_model=list[LecturaRespuesta]
)
def obtener_lecturas_por_medidor(
    medidor_id: int,
    base_datos: Session = Depends(obtener_base_datos)
):
    medidor = obtener_medidor(
        base_datos,
        medidor_id
    )

    if medidor is None:
        raise HTTPException(
            status_code=404,
            detail="Medidor no encontrado"
        )

    return listar_lecturas_medidor(
        base_datos,
        medidor_id
    )


@router.post(
    "",
    response_model=LecturaRespuesta,
    status_code=status.HTTP_201_CREATED
)
def registrar_lectura(
    datos: LecturaCrear,
    base_datos: Session = Depends(obtener_base_datos)
):
    medidor = obtener_medidor(
        base_datos,
        datos.medidor_id
    )

    if medidor is None:
        raise HTTPException(
            status_code=404,
            detail="El medidor indicado no existe"
        )

    if not medidor.activo:
        raise HTTPException(
            status_code=400,
            detail="El medidor está inactivo"
        )

    lectura = crear_lectura(
        base_datos,
        datos
    )

    analizar_lectura(
        base_datos,
        lectura
    )

    return lectura