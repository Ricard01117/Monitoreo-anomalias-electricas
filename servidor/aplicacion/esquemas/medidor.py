from pydantic import (
    BaseModel,
    ConfigDict,
    Field
)


class MedidorCrear(BaseModel):

    codigo: str = Field(
        min_length=1,
        max_length=30
    )

    nombre: str = Field(
        min_length=1,
        max_length=100
    )

    ubicacion: str | None = Field(
        default=None,
        max_length=150
    )

    estado: str | None = Field(
        default=None,
        max_length=100
    )

    municipio: str | None = Field(
        default=None,
        max_length=100
    )

    colonia: str | None = Field(
        default=None,
        max_length=150
    )

    latitud: float | None = Field(
        default=None,
        ge=-90,
        le=90
    )

    longitud: float | None = Field(
        default=None,
        ge=-180,
        le=180
    )

    activo: bool = True


class MedidorActualizar(BaseModel):

    codigo: str | None = Field(
        default=None,
        min_length=1,
        max_length=30
    )

    nombre: str | None = Field(
        default=None,
        min_length=1,
        max_length=100
    )

    ubicacion: str | None = Field(
        default=None,
        max_length=150
    )

    estado: str | None = Field(
        default=None,
        max_length=100
    )

    municipio: str | None = Field(
        default=None,
        max_length=100
    )

    colonia: str | None = Field(
        default=None,
        max_length=150
    )

    latitud: float | None = Field(
        default=None,
        ge=-90,
        le=90
    )

    longitud: float | None = Field(
        default=None,
        ge=-180,
        le=180
    )

    activo: bool | None = None


class MedidorRespuesta(BaseModel):

    id: int

    codigo: str
    nombre: str

    ubicacion: str | None

    estado: str | None
    municipio: str | None
    colonia: str | None

    latitud: float | None
    longitud: float | None

    activo: bool

    model_config = ConfigDict(
        from_attributes=True
    )