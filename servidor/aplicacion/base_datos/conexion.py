from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from aplicacion.configuracion import configuracion


motor = create_engine(
    configuracion.url_base_datos,
    pool_pre_ping=True
)


SesionLocal = sessionmaker(
    bind=motor,
    autocommit=False,
    autoflush=False
)


class Base(DeclarativeBase):
    pass


def obtener_base_datos():
    base_datos = SesionLocal()

    try:
        yield base_datos
    finally:
        base_datos.close()