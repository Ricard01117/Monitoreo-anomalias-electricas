from sqlalchemy import select
from sqlalchemy.orm import Session

from aplicacion.esquemas.lectura import LecturaCrear
from aplicacion.modelos.lectura import Lectura


def listar_lecturas(
    base_datos: Session
) -> list[Lectura]:

    consulta = (
        select(Lectura)
        .order_by(Lectura.fecha_hora.desc())
    )

    resultado = base_datos.scalars(consulta)

    return list(resultado.all())


def obtener_lectura(
    base_datos: Session,
    lectura_id: int
) -> Lectura | None:

    return base_datos.get(
        Lectura,
        lectura_id
    )


def listar_lecturas_medidor(
    base_datos: Session,
    medidor_id: int
) -> list[Lectura]:

    consulta = (
        select(Lectura)
        .where(
            Lectura.medidor_id == medidor_id
        )
        .order_by(
            Lectura.fecha_hora.desc()
        )
    )

    resultado = base_datos.scalars(consulta)

    return list(resultado.all())


def crear_lectura(
    base_datos: Session,
    datos: LecturaCrear
) -> Lectura:

    lectura = Lectura(
        medidor_id=datos.medidor_id,
        consumo=datos.consumo,
        voltaje=datos.voltaje,
        corriente=datos.corriente,
        frecuencia=datos.frecuencia
    )

    base_datos.add(lectura)
    base_datos.commit()
    base_datos.refresh(lectura)

    return lectura