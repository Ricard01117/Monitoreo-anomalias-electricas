import random

from datetime import datetime, timedelta
from math import (
    atan2,
    cos,
    radians,
    sin,
    sqrt
)

from sqlalchemy import (
    func,
    select
)

from sqlalchemy.orm import Session

from aplicacion.modelos.anomalia import Anomalia
from aplicacion.modelos.lectura import Lectura
from aplicacion.modelos.medidor import Medidor


RADIO_TIERRA_KM = 6371.0


def calcular_distancia_km(
    latitud_1: float,
    longitud_1: float,
    latitud_2: float,
    longitud_2: float
) -> float:

    lat1 = radians(latitud_1)
    lon1 = radians(longitud_1)

    lat2 = radians(latitud_2)
    lon2 = radians(longitud_2)

    diferencia_latitud = lat2 - lat1
    diferencia_longitud = lon2 - lon1

    valor = (
        sin(diferencia_latitud / 2) ** 2
        +
        cos(lat1)
        * cos(lat2)
        * sin(diferencia_longitud / 2) ** 2
    )

    angulo = 2 * atan2(
        sqrt(valor),
        sqrt(1 - valor)
    )

    return RADIO_TIERRA_KM * angulo


def obtener_semilla(
    latitud: float,
    longitud: float,
    radio_km: float
) -> int:

    return int(
        abs(latitud * 100000)
        +
        abs(longitud * 100000)
        +
        (radio_km * 1000)
    )


def generar_medidores_sinteticos(
    latitud: float,
    longitud: float,
    radio_km: float
) -> list[dict]:

    semilla = obtener_semilla(
        latitud,
        longitud,
        radio_km
    )

    generador = random.Random(
        semilla
    )

    cantidad_medidores = generador.randint(
        4,
        8
    )

    resultados = []


    for indice in range(
        1,
        cantidad_medidores + 1
    ):

        distancia = generador.uniform(
            0.2,
            max(
                0.3,
                radio_km * 0.9
            )
        )

        angulo = generador.uniform(
            0,
            360
        )

        desplazamiento_latitud = (
            distancia / 111
        ) * cos(
            radians(angulo)
        )

        divisor_longitud = (
            111
            * max(
                0.2,
                cos(
                    radians(latitud)
                )
            )
        )

        desplazamiento_longitud = (
            distancia
            / divisor_longitud
        ) * sin(
            radians(angulo)
        )

        latitud_medidor = (
            latitud
            + desplazamiento_latitud
        )

        longitud_medidor = (
            longitud
            + desplazamiento_longitud
        )

        total_lecturas = generador.randint(
            80,
            500
        )

        consumo_promedio = generador.uniform(
            380,
            850
        )

        consumo_total = (
            consumo_promedio
            * total_lecturas
        )

        total_anomalias = generador.randint(
            0,
            max(
                1,
                int(
                    total_lecturas * 0.08
                )
            )
        )

        anomalias_criticas = int(
            total_anomalias
            * generador.uniform(
                0.55,
                0.80
            )
        )

        numero_codigo = (
            semilla
            + indice
        ) % 10000

        resultados.append({
            "id": (
                f"SIM-{numero_codigo:04d}"
            ),

            "codigo": (
                f"MED-SIM-{numero_codigo:04d}"
            ),

            "nombre": (
                f"Medidor sintético {indice}"
            ),

            "estado": None,
            "municipio": None,

            "colonia": (
                f"Zona simulada {indice}"
            ),

            "latitud": round(
                latitud_medidor,
                6
            ),

            "longitud": round(
                longitud_medidor,
                6
            ),

            "distancia_km": round(
                distancia,
                2
            ),

            "lecturas": total_lecturas,

            "consumo_promedio": round(
                consumo_promedio,
                2
            ),

            "consumo_total": round(
                consumo_total,
                2
            ),

            "anomalias": total_anomalias,

            "anomalias_criticas":
                anomalias_criticas,

            "simulado": True
        })


    resultados.sort(
        key=lambda medidor:
            medidor[
                "consumo_promedio"
            ],
        reverse=True
    )

    return resultados


def obtener_medidores_reales(
    base_datos: Session,
    latitud: float,
    longitud: float,
    radio_km: float
) -> list[dict]:

    consulta = (
        select(Medidor)
        .where(
            Medidor.activo.is_(True),
            Medidor.latitud.is_not(None),
            Medidor.longitud.is_not(None)
        )
    )

    medidores = list(
        base_datos.scalars(
            consulta
        ).all()
    )

    resultados = []


    for medidor in medidores:

        distancia = calcular_distancia_km(
            latitud,
            longitud,
            medidor.latitud,
            medidor.longitud
        )

        if distancia > radio_km:
            continue


        total_lecturas = base_datos.scalar(
            select(
                func.count(
                    Lectura.id
                )
            )
            .where(
                Lectura.medidor_id
                == medidor.id
            )
        ) or 0


        consumo_promedio = base_datos.scalar(
            select(
                func.avg(
                    Lectura.consumo
                )
            )
            .where(
                Lectura.medidor_id
                == medidor.id
            )
        ) or 0


        consumo_total = base_datos.scalar(
            select(
                func.sum(
                    Lectura.consumo
                )
            )
            .where(
                Lectura.medidor_id
                == medidor.id
            )
        ) or 0


        total_anomalias = base_datos.scalar(
            select(
                func.count(
                    Anomalia.id
                )
            )
            .where(
                Anomalia.medidor_id
                == medidor.id
            )
        ) or 0


        anomalias_criticas = base_datos.scalar(
            select(
                func.count(
                    Anomalia.id
                )
            )
            .where(
                Anomalia.medidor_id
                == medidor.id,

                Anomalia.gravedad
                == "CRITICO"
            )
        ) or 0


        resultados.append({
            "id": medidor.id,

            "codigo":
                medidor.codigo,

            "nombre":
                medidor.nombre,

            "estado":
                medidor.estado,

            "municipio":
                medidor.municipio,

            "colonia":
                medidor.colonia,

            "latitud":
                medidor.latitud,

            "longitud":
                medidor.longitud,

            "distancia_km": round(
                distancia,
                2
            ),

            "lecturas": int(
                total_lecturas
            ),

            "consumo_promedio": round(
                float(
                    consumo_promedio
                ),
                2
            ),

            "consumo_total": round(
                float(
                    consumo_total
                ),
                2
            ),

            "anomalias": int(
                total_anomalias
            ),

            "anomalias_criticas": int(
                anomalias_criticas
            ),

            "simulado": False
        })


    resultados.sort(
        key=lambda medidor:
            medidor[
                "consumo_promedio"
            ],
        reverse=True
    )

    return resultados


def obtener_medidores_cercanos(
    base_datos: Session,
    latitud: float,
    longitud: float,
    radio_km: float
) -> list[dict]:

    resultados = obtener_medidores_reales(
        base_datos,
        latitud,
        longitud,
        radio_km
    )

    if resultados:
        return resultados

    return generar_medidores_sinteticos(
        latitud,
        longitud,
        radio_km
    )


def generar_lecturas_sinteticas(
    ranking: list[dict],
    latitud: float,
    longitud: float,
    radio_km: float
) -> list[dict]:

    if not ranking:
        return []

    semilla = obtener_semilla(
        latitud,
        longitud,
        radio_km
    ) + 500

    generador = random.Random(
        semilla
    )

    fecha_actual = datetime.now()

    lecturas = []


    for indice in range(20):

        medidor = ranking[
            indice % len(ranking)
        ]

        promedio = medidor[
            "consumo_promedio"
        ]

        es_pico = (
            generador.random()
            < 0.12
        )

        if es_pico:

            consumo = (
                promedio
                * generador.uniform(
                    1.45,
                    2.10
                )
            )

        else:

            consumo = (
                promedio
                * generador.uniform(
                    0.88,
                    1.12
                )
            )


        voltaje = generador.uniform(
            125.0,
            129.0
        )

        corriente = (
            consumo
            / voltaje
        )

        frecuencia = generador.uniform(
            59.8,
            60.2
        )


        lecturas.append({
            "id": (
                f"SIM-LECT-{indice + 1}"
            ),

            "medidor_id":
                medidor["id"],

            "codigo_medidor":
                medidor["codigo"],

            "fecha_hora": (
                fecha_actual
                - timedelta(
                    minutes=indice * 5
                )
            ).isoformat(),

            "consumo": round(
                consumo,
                2
            ),

            "voltaje": round(
                voltaje,
                2
            ),

            "corriente": round(
                corriente,
                2
            ),

            "frecuencia": round(
                frecuencia,
                2
            )
        })


    return lecturas


def generar_anomalias_sinteticas(
    ranking: list[dict],
    latitud: float,
    longitud: float,
    radio_km: float
) -> list[dict]:

    if not ranking:
        return []

    semilla = obtener_semilla(
        latitud,
        longitud,
        radio_km
    ) + 900

    generador = random.Random(
        semilla
    )

    fecha_actual = datetime.now()

    candidatos = [
        medidor
        for medidor in ranking
        if medidor["anomalias"] > 0
    ]

    if not candidatos:
        return []

    anomalias = []

    cantidad = min(
        5,
        len(candidatos) * 2
    )


    for indice in range(cantidad):

        medidor = candidatos[
            indice % len(candidatos)
        ]

        referencia = medidor[
            "consumo_promedio"
        ]

        if generador.random() < 0.7:

            gravedad = "CRITICO"

            desviacion = generador.uniform(
                55,
                180
            )

        else:

            gravedad = "ADVERTENCIA"

            desviacion = generador.uniform(
                20,
                49
            )


        valor_actual = (
            referencia
            * (
                1
                + desviacion / 100
            )
        )


        anomalias.append({
            "id": (
                f"SIM-ANO-{indice + 1}"
            ),

            "lectura_id": 0,

            "medidor_id":
                medidor["id"],

            "codigo_medidor":
                medidor["codigo"],

            "tipo":
                "consumo_fuera_de_patron",

            "gravedad":
                gravedad,

            "valor_actual": round(
                valor_actual,
                2
            ),

            "valor_referencia": round(
                referencia,
                2
            ),

            "porcentaje_desviacion": round(
                desviacion,
                2
            ),

            "descripcion": (
                "Consumo fuera del patrón "
                "esperado para la zona."
            ),

            "estado":
                "pendiente",

            "fecha_deteccion": (
                fecha_actual
                - timedelta(
                    minutes=indice * 12
                )
            ).isoformat()
        })


    return anomalias


def obtener_panel_zona(
    base_datos: Session,
    latitud: float,
    longitud: float,
    radio_km: float
) -> dict:

    ranking = obtener_medidores_cercanos(
        base_datos,
        latitud,
        longitud,
        radio_km
    )


    datos_simulados = any(
        medidor.get(
            "simulado",
            False
        )
        for medidor in ranking
    )


    total_medidores = len(
        ranking
    )

    total_lecturas = sum(
        medidor["lecturas"]
        for medidor in ranking
    )

    total_anomalias = sum(
        medidor["anomalias"]
        for medidor in ranking
    )

    total_criticas = sum(
        medidor.get(
            "anomalias_criticas",
            0
        )
        for medidor in ranking
    )


    # ==================================
    # DATOS SINTÉTICOS
    # ==================================

    if datos_simulados:

        lecturas_recientes = (
            generar_lecturas_sinteticas(
                ranking,
                latitud,
                longitud,
                radio_km
            )
        )

        anomalias_recientes = (
            generar_anomalias_sinteticas(
                ranking,
                latitud,
                longitud,
                radio_km
            )
        )


    # ==================================
    # DATOS REALES DE MYSQL
    # ==================================

    else:

        ids_medidores = [
            medidor["id"]
            for medidor in ranking
        ]

        codigo_por_id = {
            medidor["id"]:
                medidor["codigo"]
            for medidor in ranking
        }


        consulta_lecturas = (
            select(Lectura)
            .where(
                Lectura.medidor_id.in_(
                    ids_medidores
                )
            )
            .order_by(
                Lectura.fecha_hora.desc()
            )
            .limit(20)
        )


        registros_lecturas = list(
            base_datos.scalars(
                consulta_lecturas
            ).all()
        )


        lecturas_recientes = [
            {
                "id":
                    lectura.id,

                "medidor_id":
                    lectura.medidor_id,

                "codigo_medidor":
                    codigo_por_id.get(
                        lectura.medidor_id
                    ),

                "fecha_hora":
                    lectura.fecha_hora,

                "consumo":
                    lectura.consumo,

                "voltaje":
                    lectura.voltaje,

                "corriente":
                    lectura.corriente,

                "frecuencia":
                    lectura.frecuencia
            }

            for lectura
            in registros_lecturas
        ]


        consulta_anomalias = (
            select(Anomalia)
            .where(
                Anomalia.medidor_id.in_(
                    ids_medidores
                )
            )
            .order_by(
                Anomalia.fecha_deteccion.desc()
            )
            .limit(5)
        )


        registros_anomalias = list(
            base_datos.scalars(
                consulta_anomalias
            ).all()
        )


        anomalias_recientes = [
            {
                "id":
                    anomalia.id,

                "lectura_id":
                    anomalia.lectura_id,

                "medidor_id":
                    anomalia.medidor_id,

                "codigo_medidor":
                    codigo_por_id.get(
                        anomalia.medidor_id
                    ),

                "tipo":
                    anomalia.tipo,

                "gravedad":
                    anomalia.gravedad,

                "valor_actual":
                    anomalia.valor_actual,

                "valor_referencia":
                    anomalia.valor_referencia,

                "porcentaje_desviacion":
                    anomalia.porcentaje_desviacion,

                "descripcion":
                    anomalia.descripcion,

                "estado":
                    anomalia.estado,

                "fecha_deteccion":
                    anomalia.fecha_deteccion
            }

            for anomalia
            in registros_anomalias
        ]


    consumos_recientes = [
        lectura["consumo"]
        for lectura in lecturas_recientes
    ]


    if consumos_recientes:

        consumo_promedio = (
            sum(consumos_recientes)
            / len(consumos_recientes)
        )

        consumo_maximo = max(
            consumos_recientes
        )

        consumo_minimo = min(
            consumos_recientes
        )

    else:

        consumo_promedio = 0
        consumo_maximo = 0
        consumo_minimo = 0


    porcentaje_normales = 100.0

    if total_lecturas > 0:

        porcentaje_normales = (
            (
                total_lecturas
                - total_anomalias
            )
            / total_lecturas
        ) * 100

        porcentaje_normales = max(
            0,
            porcentaje_normales
        )


    resumen = {
        "medidores": {
            "total":
                total_medidores,

            "activos":
                total_medidores
        },

        "lecturas": {
            "total":
                total_lecturas
        },

        "anomalias": {
            "total":
                total_anomalias,

            "criticas":
                total_criticas,

            "pendientes":
                total_anomalias
        },

        "ultima_lectura": (
            lecturas_recientes[0]
            if lecturas_recientes
            else None
        )
    }


    analisis = {
        "consumo": {
            "promedio": round(
                consumo_promedio,
                2
            ),

            "maximo": round(
                consumo_maximo,
                2
            ),

            "minimo": round(
                consumo_minimo,
                2
            )
        },

        "lecturas": {
            "total":
                total_lecturas,

            "normales_porcentaje": round(
                porcentaje_normales,
                2
            )
        },

        "anomalias": {
            "total":
                total_anomalias
        }
    }


    return {
        "centro": {
            "latitud":
                latitud,

            "longitud":
                longitud
        },

        "radio_km":
            radio_km,

        "datos_simulados":
            datos_simulados,

        "mensaje": (
            "Datos sintéticos generados "
            "para fines demostrativos."
            if datos_simulados
            else
            "Datos almacenados en MySQL."
        ),

        # Compatibilidad con el mapa actual.

        "medidores_encontrados":
            total_medidores,

        "lecturas":
            total_lecturas,

        "anomalias":
            total_anomalias,

        "ranking":
            ranking,

        # Datos para sincronizar
        # todo el Dashboard.

        "resumen":
            resumen,

        "analisis":
            analisis,

        "lecturas_recientes":
            lecturas_recientes,

        "anomalias_recientes":
            anomalias_recientes
    }