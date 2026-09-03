from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from aplicacion.base_datos.conexion import Base


class Lectura(Base):
    __tablename__ = "lecturas"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    medidor_id: Mapped[int] = mapped_column(
        ForeignKey("medidores.id"),
        nullable=False,
        index=True
    )

    fecha_hora: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.now,
        nullable=False
    )

    consumo: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    voltaje: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    corriente: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    frecuencia: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    medidor = relationship("Medidor")