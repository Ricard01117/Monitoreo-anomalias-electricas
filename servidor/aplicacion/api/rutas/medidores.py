from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status
)
from sqlalchemy.orm import Session

from aplicacion.base_datos.conexion import obtener_base_datos
from aplicacion.esquemas.medidor import (
    MedidorActualizar,
    MedidorCrear,
    MedidorRespuesta
)
from aplicacion.servicios.medidor import (
    actualizar_medidor,
    crear_medidor,
    eliminar_medidor,
    listar_medidores,
    obtener_medidor,
    obtener_medidor_por_codigo
)


router = APIRouter(
    prefix="/medidores",
    tags=["Medidores"]
)


@router.get(
    "",
    response_model=list[MedidorRespuesta]
)
def obtener_medidores(
    base_datos: Session = Depends(obtener_base_datos)
):
    return listar_medidores(base_datos)


@router.get(
    "/{medidor_id}",
    response_model=MedidorRespuesta
)
def obtener_medidor_por_id(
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

    return medidor


@router.post(
    "",
    response_model=MedidorRespuesta,
    status_code=status.HTTP_201_CREATED
)
def registrar_medidor(
    datos: MedidorCrear,
    base_datos: Session = Depends(obtener_base_datos)
):
    existente = obtener_medidor_por_codigo(
        base_datos,
        datos.codigo
    )

    if existente:
        raise HTTPException(
            status_code=400,
            detail="Ya existe un medidor con ese código"
        )

    return crear_medidor(
        base_datos,
        datos
    )


@router.put(
    "/{medidor_id}",
    response_model=MedidorRespuesta
)
def modificar_medidor(
    medidor_id: int,
    datos: MedidorActualizar,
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

    if datos.codigo is not None:
        existente = obtener_medidor_por_codigo(
            base_datos,
            datos.codigo
        )

        if existente and existente.id != medidor_id:
            raise HTTPException(
                status_code=400,
                detail="Ya existe un medidor con ese código"
            )

    return actualizar_medidor(
        base_datos,
        medidor,
        datos
    )


@router.delete(
    "/{medidor_id}"
)
def borrar_medidor(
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

    eliminar_medidor(
        base_datos,
        medidor
    )

    return {
        "mensaje": "Medidor eliminado correctamente"
    }