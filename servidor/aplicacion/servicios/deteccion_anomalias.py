from statistics import median

from sqlalchemy import select
from sqlalchemy.orm import Session

from aplicacion.modelos.anomalia import Anomalia
from aplicacion.modelos.lectura import Lectura


MINIMO_LECTURAS_HISTORICAS = 4
MAXIMO_LECTURAS_HISTORICAS = 20


def obtener_lecturas_anteriores(
    base_datos: Session,
    lectura: Lectura
) -> list[Lectura]:

    consulta = (
        select(Lectura)
        .where(
            Lectura.medidor_id == lectura.medidor_id,
            Lectura.id != lectura.id
        )
        .order_by(
            Lectura.fecha_hora.desc()
        )
        .limit(MAXIMO_LECTURAS_HISTORICAS)
    )

    resultado = base_datos.scalars(consulta)

    return list(resultado.all())


def calcular_valor_referencia(
    lecturas: list[Lectura]
) -> float:

    consumos = [
        lectura.consumo
        for lectura in lecturas
    ]

    return float(median(consumos))


def calcular_desviacion_porcentual(
    valor_actual: float,
    valor_referencia: float
) -> float:

    if valor_referencia == 0:
        return 0

    diferencia = abs(
        valor_actual - valor_referencia
    )

    return (
        diferencia / valor_referencia
    ) * 100


def clasificar_gravedad(
    porcentaje: float
) -> str:

    if porcentaje < 20:
        return "NORMAL"

    if porcentaje < 50:
        return "ADVERTENCIA"

    return "CRITICO"


def analizar_lectura(
    base_datos: Session,
    lectura: Lectura
) -> Anomalia | None:

    historico = obtener_lecturas_anteriores(
        base_datos,
        lectura
    )

    if len(historico) < MINIMO_LECTURAS_HISTORICAS:
        return None

    referencia = calcular_valor_referencia(
        historico
    )

    porcentaje = calcular_desviacion_porcentual(
        lectura.consumo,
        referencia
    )

    gravedad = clasificar_gravedad(
        porcentaje
    )

    if gravedad == "NORMAL":
        return None

    anomalia = Anomalia(
        lectura_id=lectura.id,
        medidor_id=lectura.medidor_id,
        tipo="consumo_fuera_de_patron",
        gravedad=gravedad,
        valor_actual=lectura.consumo,
        valor_referencia=round(
            referencia,
            2
        ),
        porcentaje_desviacion=round(
            porcentaje,
            2
        ),
        descripcion=(
            f"El consumo registrado fue de "
            f"{lectura.consumo:.2f}, mientras que "
            f"el valor habitual reciente es de "
            f"{referencia:.2f}."
        ),
        estado="pendiente"
    )

    base_datos.add(anomalia)
    base_datos.commit()
    base_datos.refresh(anomalia)

    return anomalia