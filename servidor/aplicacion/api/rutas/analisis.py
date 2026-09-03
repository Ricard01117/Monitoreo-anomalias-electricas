from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)
from sqlalchemy import (
    func,
    select
)
from sqlalchemy.orm import Session

from aplicacion.base_datos.conexion import obtener_base_datos
from aplicacion.modelos.anomalia import Anomalia
from aplicacion.modelos.lectura import Lectura
from aplicacion.modelos.medidor import Medidor


router = APIRouter(
    prefix="/analisis",
    tags=["Analisis"]
)


@router.get("/general")
def analisis_general(
    base_datos: Session = Depends(obtener_base_datos)
):

    promedio_consumo = base_datos.scalar(
        select(
            func.avg(Lectura.consumo)
        )
    )

    consumo_maximo = base_datos.scalar(
        select(
            func.max(Lectura.consumo)
        )
    )

    consumo_minimo = base_datos.scalar(
        select(
            func.min(Lectura.consumo)
        )
    )

    promedio_voltaje = base_datos.scalar(
        select(
            func.avg(Lectura.voltaje)
        )
    )

    promedio_corriente = base_datos.scalar(
        select(
            func.avg(Lectura.corriente)
        )
    )

    promedio_frecuencia = base_datos.scalar(
        select(
            func.avg(Lectura.frecuencia)
        )
    )

    total_lecturas = base_datos.scalar(
        select(
            func.count(Lectura.id)
        )
    ) or 0

    total_anomalias = base_datos.scalar(
        select(
            func.count(Anomalia.id)
        )
    ) or 0

    porcentaje_normales = 100

    if total_lecturas > 0:
        porcentaje_normales = (
            (
                total_lecturas
                - total_anomalias
            )
            / total_lecturas
        ) * 100

    return {
        "consumo": {
            "promedio": round(
                promedio_consumo or 0,
                2
            ),
            "maximo": round(
                consumo_maximo or 0,
                2
            ),
            "minimo": round(
                consumo_minimo or 0,
                2
            )
        },
        "promedios": {
            "voltaje": round(
                promedio_voltaje or 0,
                2
            ),
            "corriente": round(
                promedio_corriente or 0,
                2
            ),
            "frecuencia": round(
                promedio_frecuencia or 0,
                2
            )
        },
        "lecturas": {
            "total": total_lecturas,
            "normales_porcentaje": round(
                porcentaje_normales,
                2
            )
        },
        "anomalias": {
            "total": total_anomalias
        }
    }


@router.get("/medidor/{medidor_id}")
def analisis_medidor(
    medidor_id: int,
    base_datos: Session = Depends(obtener_base_datos)
):

    medidor = base_datos.get(
        Medidor,
        medidor_id
    )

    if medidor is None:
        raise HTTPException(
            status_code=404,
            detail="Medidor no encontrado"
        )

    promedio = base_datos.scalar(
        select(
            func.avg(Lectura.consumo)
        ).where(
            Lectura.medidor_id
            == medidor_id
        )
    )

    maximo = base_datos.scalar(
        select(
            func.max(Lectura.consumo)
        ).where(
            Lectura.medidor_id
            == medidor_id
        )
    )

    minimo = base_datos.scalar(
        select(
            func.min(Lectura.consumo)
        ).where(
            Lectura.medidor_id
            == medidor_id
        )
    )

    total = base_datos.scalar(
        select(
            func.count(Lectura.id)
        ).where(
            Lectura.medidor_id
            == medidor_id
        )
    ) or 0

    anomalias = base_datos.scalar(
        select(
            func.count(Anomalia.id)
        ).where(
            Anomalia.medidor_id
            == medidor_id
        )
    ) or 0

    return {
        "medidor": {
            "id": medidor.id,
            "codigo": medidor.codigo,
            "nombre": medidor.nombre
        },
        "lecturas": total,
        "consumo": {
            "promedio": round(
                promedio or 0,
                2
            ),
            "maximo": round(
                maximo or 0,
                2
            ),
            "minimo": round(
                minimo or 0,
                2
            )
        },
        "anomalias": anomalias
    }