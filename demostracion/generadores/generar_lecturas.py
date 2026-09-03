import argparse
import random
import time

import requests


URL_API = "http://127.0.0.1:8000/api/lecturas"


def generar_lectura_normal(
    medidor_id: int
) -> dict:

    consumo = random.uniform(
        420,
        480
    )

    voltaje = random.uniform(
        125,
        129
    )

    frecuencia = random.uniform(
        59.8,
        60.2
    )

    corriente = consumo / 127

    return {
        "medidor_id": medidor_id,
        "consumo": round(consumo, 2),
        "voltaje": round(voltaje, 2),
        "corriente": round(corriente, 2),
        "frecuencia": round(frecuencia, 2)
    }


def generar_lectura_anomala(
    medidor_id: int
) -> dict:

    consumo = random.uniform(
        900,
        1600
    )

    voltaje = random.uniform(
        125,
        130
    )

    frecuencia = random.uniform(
        59.5,
        60.5
    )

    corriente = consumo / 127

    return {
        "medidor_id": medidor_id,
        "consumo": round(consumo, 2),
        "voltaje": round(voltaje, 2),
        "corriente": round(corriente, 2),
        "frecuencia": round(frecuencia, 2)
    }


def enviar_lectura(
    lectura: dict
) -> bool:

    try:
        respuesta = requests.post(
            URL_API,
            json=lectura,
            timeout=5
        )

        if respuesta.status_code == 201:
            return True

        print(
            "Error:",
            respuesta.status_code,
            respuesta.text
        )

        return False

    except requests.RequestException as error:
        print(
            "No se pudo conectar con la API:",
            error
        )

        return False


def ejecutar_simulacion(
    cantidad: int,
    medidor_id: int,
    porcentaje_anomalias: float,
    pausa: float
):

    correctas = 0
    anomalas_generadas = 0

    for numero in range(
        1,
        cantidad + 1
    ):

        generar_anomalia = (
            random.random()
            < porcentaje_anomalias
        )

        if generar_anomalia:
            lectura = generar_lectura_anomala(
                medidor_id
            )

            tipo = "ANOMALA"
            anomalas_generadas += 1

        else:
            lectura = generar_lectura_normal(
                medidor_id
            )

            tipo = "NORMAL"

        resultado = enviar_lectura(
            lectura
        )

        if resultado:
            correctas += 1

            print(
                f"[{numero}/{cantidad}] "
                f"{tipo} | "
                f"Consumo: {lectura['consumo']}"
            )

        if pausa > 0:
            time.sleep(pausa)

    print()
    print("SIMULACION FINALIZADA")
    print("---------------------")
    print(
        f"Lecturas enviadas: {correctas}"
    )
    print(
        f"Anomalias generadas: "
        f"{anomalas_generadas}"
    )


if __name__ == "__main__":

    parser = argparse.ArgumentParser(
        description=(
            "Generador de lecturas eléctricas "
            "sintéticas."
        )
    )

    parser.add_argument(
        "--cantidad",
        type=int,
        default=100
    )

    parser.add_argument(
        "--medidor",
        type=int,
        default=1
    )

    parser.add_argument(
        "--anomalias",
        type=float,
        default=0.05
    )

    parser.add_argument(
        "--pausa",
        type=float,
        default=0
    )

    argumentos = parser.parse_args()

    ejecutar_simulacion(
        cantidad=argumentos.cantidad,
        medidor_id=argumentos.medidor,
        porcentaje_anomalias=argumentos.anomalias,
        pausa=argumentos.pausa
    )