from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from aplicacion.base_datos.conexion import obtener_base_datos
from aplicacion.modelos.anomalia import Anomalia
from aplicacion.modelos.lectura import Lectura
from aplicacion.modelos.medidor import Medidor


router = APIRouter(
    prefix="/panel",
    tags=["Panel"]
)


@router.get("/resumen")
def obtener_resumen(
    base_datos: Session = Depends(obtener_base_datos)
):
    total_medidores = base_datos.scalar(
        select(func.count(Medidor.id))
    ) or 0

    medidores_activos = base_datos.scalar(
        select(func.count(Medidor.id)).where(
            Medidor.activo.is_(True)
        )
    ) or 0

    total_lecturas = base_datos.scalar(
        select(func.count(Lectura.id))
    ) or 0

    total_anomalias = base_datos.scalar(
        select(func.count(Anomalia.id))
    ) or 0

    anomalias_criticas = base_datos.scalar(
        select(func.count(Anomalia.id)).where(
            Anomalia.gravedad == "CRITICO"
        )
    ) or 0

    anomalias_pendientes = base_datos.scalar(
        select(func.count(Anomalia.id)).where(
            Anomalia.estado == "pendiente"
        )
    ) or 0

    ultima_lectura = base_datos.scalar(
        select(Lectura)
        .order_by(Lectura.fecha_hora.desc())
        .limit(1)
    )

    return {
        "medidores": {
            "total": total_medidores,
            "activos": medidores_activos
        },
        "lecturas": {
            "total": total_lecturas
        },
        "anomalias": {
            "total": total_anomalias,
            "criticas": anomalias_criticas,
            "pendientes": anomalias_pendientes
        },
        "ultima_lectura": {
            "consumo": ultima_lectura.consumo,
            "voltaje": ultima_lectura.voltaje,
            "corriente": ultima_lectura.corriente,
            "frecuencia": ultima_lectura.frecuencia,
            "fecha_hora": ultima_lectura.fecha_hora
        } if ultima_lectura else None
    }