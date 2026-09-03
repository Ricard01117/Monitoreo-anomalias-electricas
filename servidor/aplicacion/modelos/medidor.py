from sqlalchemy import (
    Boolean,
    Float,
    Integer,
    String
)
from sqlalchemy.orm import (
    Mapped,
    mapped_column
)

from aplicacion.base_datos.conexion import Base


class Medidor(Base):
    __tablename__ = "medidores"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    codigo: Mapped[str] = mapped_column(
        String(30),
        unique=True,
        nullable=False,
        index=True
    )

    nombre: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    ubicacion: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    estado: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    municipio: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    colonia: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    latitud: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    longitud: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    activo: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )