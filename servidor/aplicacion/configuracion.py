from pydantic_settings import (
    BaseSettings,
    SettingsConfigDict
)


class Configuracion(BaseSettings):
    nombre_aplicacion: str = (
        "Monitoreo de Anomalías Eléctricas"
    )

    db_host: str = "localhost"
    db_port: int = 3307

    db_nombre: str
    db_usuario: str
    db_password: str

    db_ssl: bool = False

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    @property
    def url_base_datos(self) -> str:
        return (
            f"mysql+pymysql://"
            f"{self.db_usuario}:"
            f"{self.db_password}@"
            f"{self.db_host}:"
            f"{self.db_port}/"
            f"{self.db_nombre}"
            f"?charset=utf8mb4"
        )


configuracion = Configuracion()