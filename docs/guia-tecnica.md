[Volver a Clima](../README.md)

# Guía técnica

## Ejecución y pruebas

Usá Node.js 22 o superior con npm. El proyecto web utiliza las API integradas de Node y una copia local de Leaflet. Ejecutá los comandos desde la raíz del repositorio.

| Comando | Resultado |
|---|---|
| `npm start` | Genera el módulo y sirve la app en [127.0.0.1:8787](http://127.0.0.1:8787), solo en el equipo local. |
| `npm test` | Comprueba los recursos de interfaz, las capas, las muestras faltantes y la recuperación de imágenes. |
| `npm run test:live` | Consulta los proveedores a través del módulo de servidor. Valida fechas, 192 horas de datos, los cuatro modelos, el buscador y dos mosaicos IR de la misma hora. Necesita Internet. |
| `npm run build` | Integra los recursos y las rutas en `worker/index.js`. Este archivo se genera localmente. |
| `npm run portable` | Regenera [index.html](../index.html) con los estilos, scripts, Leaflet, procesadores y copias de respaldo. |

El sitio publicado, el repositorio y la APK tienen ciclos de actualización separados. Un cambio en GitHub no modifica automáticamente el sitio. La app Android abre el dominio definido en `HOME`. Para cambiarlo, seguí la [guía de Android](../android/README.md).

## Recorrido de una consulta

```mermaid
flowchart TD
  W["Navegador"] --> UI["Interfaz web"]
  A["Android · WebView"] --> UI
  UI --> S["Servidor de Clima"]
  S --> M["Open-Meteo · modelos y ciudades"]
  S --> N["NASA GIBS · GOES-Este"]
  S --> R["SMN Argentina y DMH Paraguay"]
  UI --> O["OpenStreetMap · mapa base"]
  UI -.-> C["Almacenamiento local"]
```

La [interfaz](../web/app.js) selecciona las series de cada modelo y calcula las medias en el dispositivo. Los identificadores son `ecmwf_ifs025`, `gfs_global`, `icon_global` y `gem_global`. La tabla muestra siete días. El octavo día de datos horarios permite completar el último intervalo de lluvia de la semana.

Los mapas de viento y temperatura interpolan valores de una cuadrícula de 45 puntos. Si falla la descarga, puede usar una malla de 15 puntos. El valor de la ciudad se consulta por separado. Una diferencia entre el color del fondo y el número de la ciudad puede deberse a esa interpolación.

La capa de precipitación consulta el servicio WCS de GeoMet para obtener la grilla GDPS de 0,15° en GeoTIFF. Resta los acumulados al inicio y al final del período de 24 horas de una misma corrida. Conserva el origen de la grilla al ampliar la cobertura y genera teselas en Web Mercator. La leyenda informa el valor de GEM para el lugar elegido. La tabla y el marcador usan las series de Open-Meteo.

## Rutas de datos

El servidor admite las siguientes consultas GET. Las rutas meteorológicas validan las coordenadas y los productos en [weather.mjs](../worker/weather.mjs). Para probar con Formosa, iniciá el servidor y abrí [el pronóstico diario](http://127.0.0.1:8787/meteo/daily?latitude=-26.18&longitude=-58.17).

| Ruta | Parámetros o ejemplo | Respuesta |
|---|---|---|
| `/meteo/city` | `?name=Formosa` | Hasta seis coincidencias de localidades. |
| `/meteo/daily` | `?latitude=-26.18&longitude=-58.17` | Siete días de máximas, mínimas, precipitación, viento máximo y estado. |
| `/meteo/hourly` | Las mismas coordenadas | Ocho días en hora local con sensación térmica, ráfagas, dirección y estado diurno, entre otros datos. |
| `/meteo/grid` | `latitude` y `longitude` con 15 o 45 valores separados por comas y `timezone` | Series diarias para interpolar las capas del mapa. |
| `/meteo/ir/default/6/36/21.png` | Última escena, zoom, fila y columna | Mosaico PNG y cabecera `layer-time-actual`. Puede reemplazarse `default` por la fecha UTC de la escena dentro de las últimas 24 horas. |
| `/ar` | Sin parámetros | Datos por estación del [procesador SMN](../worker/ar.mjs). |
| `/py` | Sin parámetros | Pronósticos por localidad del [procesador DMH](../worker/py.mjs). |

Las consultas de pronóstico se reutilizan durante cinco minutos en el servidor y las regionales durante treinta. Un refresco manual puede devolver la misma información. Las copias locales dependen del almacenamiento disponible en el navegador.

## Si falta información

| Síntoma | Qué comprobar |
|---|---|
| «Pronóstico horario guardado» | Falló la actualización. La app conserva la copia compatible y reintenta al minuto. Revisá la fecha y usá el botón de actualización. |
| Faltan capas de viento o temperatura | Centrá el mapa, esperá el reintento y comprobá si la leyenda identifica una copia guardada. El código 429 indica un límite temporal de consultas. |
| La imagen IR no cambia | Revisá la hora en la leyenda. El visor intenta completar el conjunto con imágenes de una misma escena. Para ver acumulados elegí **Pronóstico mm**. |
| Regional muestra una copia o no tiene fechas vigentes | Probá el sitio publicado o el servidor local. Al abrir el HTML directamente, el navegador puede bloquear las consultas entre dominios. |
| En Android no se actualizan los datos | Abrí el mismo sitio desde el navegador del teléfono y compará los resultados. Verificá la conexión y la versión de Android System WebView. La prueba de red del servidor no sustituye una prueba en el dispositivo. |

## Publicación

Para servir el HTML portátil alcanza un alojamiento estático. Para disponer de las rutas de datos, el alojamiento debe ejecutar el módulo generado por `npm run build` y atender las solicitudes de la interfaz y del servidor en el mismo origen. GitHub Pages puede publicar el HTML, pero no ejecuta el módulo. El servidor de desarrollo se limita a la dirección local.
