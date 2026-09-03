from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from aplicacion.base_datos.conexion import obtener_base_datos


router = APIRouter(
    prefix="/salud",
    tags=["Salud"],
)


@router.get("")
def verificar_salud():
    return {
        "estado": "correcto",
        "mensaje": "El servidor está funcionando correctamente"
    }


@router.get("/base-datos")
def verificar_base_datos(
    base_datos: Session = Depends(obtener_base_datos)
):
    base_datos.execute(text("SELECT 1"))

    return {
        "estado": "correcto",
        "mensaje": "La conexión con MySQL funciona correctamente"
    }