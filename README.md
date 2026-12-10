# Monitoreo de anomalías eléctricas — demostración local

Sistema React/Vite para visualizar lecturas, medidores y anomalías eléctricas. La versión publicada es una demostración autónoma: no necesita Render, FastAPI, MySQL, Google Maps ni claves API de mapas.

## Uso
```powershell
cd interfaz
npm.cmd ci
npm.cmd test
npm.cmd run dev
```

## Funciones
- Panel general y análisis por zona: OpenStreetMap con respaldo de mapa geográfico local, selección de ciudad o coordenadas, radio, ranking, gráficas y estadísticas.
- Monitoreo: generación de 20 lecturas sintéticas por solicitud para un medidor activo.
- Detección por mediana de las últimas 20 lecturas (mínimo 4): advertencia desde 20%, crítica desde 50%.
- Medidores: alta, edición, activación/desactivación y eliminación cuando no tienen lecturas asociadas.
- Anomalías: revisión, cierre, filtros y estado persistente.
- Configuración de apariencia y ayuda mediante voz del navegador.

En el primer acceso se generan 6 medidores y 288 lecturas ficticias. Las zonas sin registros tienen una simulación temporal. No se importaron registros de la base MySQL remota, ni se reciben lecturas de dispositivos físicos. No debe utilizarse como sistema de supervisión de una red eléctrica real.

Los cambios se guardan en LocalStorage del navegador (clave `monitoreo-electrico:v1`); son independientes por navegador, perfil y origen. Las simulaciones guardadas tienen un límite de 10 000 lecturas y el almacenamiento depende de la cuota del navegador. Borrar los datos del sitio elimina los registros locales. Las cuentas no se sincronizan entre dispositivos. El backend Python histórico y su generador por API se conservan como referencia, pero no intervienen en la versión local.

Mapa en línea: teselas estándar de OpenStreetMap (https://www.openstreetmap.org/copyright), mediante Leaflet. Requiere internet; los datos eléctricos permanecen locales. Si las teselas no cargan, se ofrece automáticamente el mapa local. Sin descarga masiva ni geocodificación externa. Mapa local alternativo: contorno de México de Natural Earth, escala 1:50m, datos de dominio público distribuidos mediante world-atlas 2.0.2 (https://github.com/topojson/world-atlas). No incorpora calles, imágenes satelitales ni geocodificación de direcciones. La voz depende de las voces disponibles en el navegador.

## Publicación
GitHub Actions ejecuta pruebas y compila para GitHub Pages al publicar cambios en main. En GitHub, Settings → Pages debe usar GitHub Actions. URL esperada:
https://ricard01117.github.io/Monitoreo-anomalias-electricas/

GitHub Pages aloja el frontend estático; no hay servidor de aplicación que deba permanecer encendido. La URL depende de que GitHub Pages y el repositorio sigan habilitados.
