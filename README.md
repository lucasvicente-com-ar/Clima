# Clima

[Aplicación web](https://clima.lucasvicente.chatgpt.site) de pronósticos para siete días. Abre en Formosa, Argentina, y permite buscar otras localidades.

La pantalla inicial promedia los valores disponibles de ECMWF, GFS, ICON y GEM. Incluye intervalos de tres horas, comparación diaria y mapas de temperatura, viento y lluvia. La vista regional conserva por separado los datos del SMN argentino y la DMH paraguaya. El infrarrojo muestra nubosidad, sin estimar milímetros de precipitación.

## Versión de un archivo

Abrí [index.html](index.html) en el navegador. Incluye los estilos, los scripts y Leaflet. Requiere Internet para actualizar los pronósticos, el mapa y las imágenes. Ejecutá `npm run portable` para regenerarlo después de modificar el código.

El HTML consulta los proveedores directamente. Si el navegador bloquea las consultas al SMN o la DMH por restricciones de origen (CORS), la vista regional usa copias fechadas o avisa que no hay datos vigentes. Para usar el intermediario de red y actualizar las fuentes regionales, abrí la aplicación web del enlace superior o ejecutá el servidor local.

## Ejecución local

Con Node.js 22 o superior, desde la raíz del proyecto ejecutá estos comandos.

```sh
npm test
npm start
```

Abrí [localhost](http://127.0.0.1:8787). El servidor escucha solo en el equipo local. Los datos actualizados requieren Internet. Ejecutá `npm run test:live` para comprobar la descarga de pronósticos e imágenes desde el servidor.

## Estructura

- `web/` contiene la interfaz, Leaflet y muestras fechadas para pruebas y respaldo.
- `worker/` contiene las consultas a los proveedores y los procesadores regionales. El comando `npm run build` genera el módulo de servidor `worker/index.js`.
- `scripts/` contiene las herramientas de compilación, servidor local y pruebas.
- [Android](android/README.md) contiene el proyecto Gradle para Android Studio. La app utiliza WebView para abrir el sitio publicado. Para otro dominio, cambiá HOME en MainActivity.java y recompilá.

El alojamiento requiere un servidor que ejecute el módulo y atienda las rutas de datos. GitHub Pages por sí solo no ejecuta ese módulo. Subir cambios a este repositorio no actualiza automáticamente el sitio.

## Créditos

**Idea y dirección del proyecto** · [Lucas M. Vicente](https://github.com/lucasvicente-com-ar)

### Fuentes de datos y cartografía

[Open-Meteo](https://open-meteo.com/), [GeoNames](https://www.geonames.org/), [OpenStreetMap](https://www.openstreetmap.org/copyright), [NASA GIBS](https://www.earthdata.nasa.gov/gibs), NOAA GOES-Este, [SMN](https://www.smn.gob.ar/) y [DMH](https://www.meteorologia.gov.py/pronostico/). El mapa utiliza [Leaflet](web/Leaflet-LICENSE.txt).
