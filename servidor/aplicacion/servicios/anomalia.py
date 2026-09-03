from sqlalchemy import select
from sqlalchemy.orm import Session

from aplicacion.modelos.anomalia import Anomalia


def listar_anomalias(
    base_datos: Session
) -> list[Anomalia]:

    consulta = (
        select(Anomalia)
        .order_by(
            Anomalia.fecha_deteccion.desc()
        )
    )

    resultado = base_datos.scalars(
        consulta
    )

    return list(
        resultado.all()
    )


def obtener_anomalia(
    base_datos: Session,
    anomalia_id: int
) -> Anomalia | None:

    return base_datos.get(
        Anomalia,
        anomalia_id
    )


def listar_anomalias_medidor(
    base_datos: Session,
    medidor_id: int
) -> list[Anomalia]:

    consulta = (
        select(Anomalia)
        .where(
            Anomalia.medidor_id == medidor_id
        )
        .order_by(
            Anomalia.fecha_deteccion.desc()
        )
    )

    resultado = base_datos.scalars(
        consulta
    )

    return list(
        resultado.all()
    )


def actualizar_estado_anomalia(
    base_datos: Session,
    anomalia: Anomalia,
    estado: str
) -> Anomalia:

    anomalia.estado = estado

    base_datos.commit()
    base_datos.refresh(anomalia)

    return anomalia