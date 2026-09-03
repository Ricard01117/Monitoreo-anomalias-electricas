from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from aplicacion.base_datos.conexion import Base


class Anomalia(Base):
    __tablename__ = "anomalias"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    lectura_id: Mapped[int] = mapped_column(
        ForeignKey("lecturas.id"),
        nullable=False,
        index=True
    )

    medidor_id: Mapped[int] = mapped_column(
        ForeignKey("medidores.id"),
        nullable=False,
        index=True
    )

    tipo: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    gravedad: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    valor_actual: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    valor_referencia: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    porcentaje_desviacion: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    descripcion: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    estado: Mapped[str] = mapped_column(
        String(20),
        default="pendiente",
        nullable=False
    )

    fecha_deteccion: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.now,
        nullable=False
    )