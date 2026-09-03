from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AnomaliaRespuesta(BaseModel):
    id: int
    lectura_id: int
    medidor_id: int

    tipo: str
    gravedad: str

    valor_actual: float
    valor_referencia: float
    porcentaje_desviacion: float

    descripcion: str
    estado: str

    fecha_deteccion: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


class AnomaliaEstadoActualizar(BaseModel):
    estado: str