import ssl

from sqlalchemy import (
    create_engine
)

from sqlalchemy.orm import (
    DeclarativeBase,
    sessionmaker
)

from aplicacion.configuracion import (
    configuracion
)


argumentos_conexion = {}


if configuracion.db_ssl:
    contexto_ssl = ssl.SSLContext(
        ssl.PROTOCOL_TLS_CLIENT
    )

    contexto_ssl.check_hostname = False
    contexto_ssl.verify_mode = ssl.CERT_NONE

    argumentos_conexion["ssl"] = (
        contexto_ssl
    )


motor = create_engine(
    configuracion.url_base_datos,
    pool_pre_ping=True,
    connect_args=argumentos_conexion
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