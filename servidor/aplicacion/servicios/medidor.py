from sqlalchemy import select
from sqlalchemy.orm import Session

from aplicacion.esquemas.medidor import (
    MedidorActualizar,
    MedidorCrear
)
from aplicacion.modelos.medidor import Medidor


def listar_medidores(
    base_datos: Session
) -> list[Medidor]:

    consulta = (
        select(Medidor)
        .order_by(Medidor.id)
    )

    resultado = base_datos.scalars(
        consulta
    )

    return list(
        resultado.all()
    )


def obtener_medidor(
    base_datos: Session,
    medidor_id: int
) -> Medidor | None:

    return base_datos.get(
        Medidor,
        medidor_id
    )


def obtener_medidor_por_codigo(
    base_datos: Session,
    codigo: str
) -> Medidor | None:

    consulta = (
        select(Medidor)
        .where(
            Medidor.codigo == codigo
        )
    )

    return base_datos.scalar(
        consulta
    )


def crear_medidor(
    base_datos: Session,
    datos: MedidorCrear
) -> Medidor:

    medidor = Medidor(
        codigo=datos.codigo,
        nombre=datos.nombre,
        ubicacion=datos.ubicacion,
        estado=datos.estado,
        municipio=datos.municipio,
        colonia=datos.colonia,
        latitud=datos.latitud,
        longitud=datos.longitud,
        activo=datos.activo
    )

    base_datos.add(
        medidor
    )

    base_datos.commit()

    base_datos.refresh(
        medidor
    )

    return medidor


def actualizar_medidor(
    base_datos: Session,
    medidor: Medidor,
    datos: MedidorActualizar
) -> Medidor:

    cambios = datos.model_dump(
        exclude_unset=True
    )

    for campo, valor in cambios.items():

        setattr(
            medidor,
            campo,
            valor
        )

    base_datos.commit()

    base_datos.refresh(
        medidor
    )

    return medidor


def eliminar_medidor(
    base_datos: Session,
    medidor: Medidor
) -> None:

    base_datos.delete(
        medidor
    )

    base_datos.commit()