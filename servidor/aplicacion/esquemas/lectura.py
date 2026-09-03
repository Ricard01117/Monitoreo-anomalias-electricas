from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class LecturaCrear(BaseModel):
    medidor_id: int = Field(gt=0)

    consumo: float = Field(ge=0)
    voltaje: float = Field(gt=0)
    corriente: float = Field(ge=0)
    frecuencia: float = Field(gt=0)


class LecturaRespuesta(BaseModel):
    id: int
    medidor_id: int
    fecha_hora: datetime
    consumo: float
    voltaje: float
    corriente: float
    frecuencia: float

    model_config = ConfigDict(
        from_attributes=True
    )