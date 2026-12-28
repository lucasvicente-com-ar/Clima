<div align="center">
  <a href="https://lucasvicente-com-ar.github.io/Clima/"><img src="docs/img/portada.svg" width="100%" alt="Clima · Cuatro modelos, un promedio · ECMWF, GFS, ICON y GEM"></a>
  <p><strong><a href="https://lucasvicente-com-ar.github.io/Clima/">Abrir Clima en GitHub Pages</a></strong> &nbsp; · &nbsp; <a href="#cómo-se-calcula-el-promedio">El promedio</a> &nbsp; · &nbsp; <a href="#en-el-celular">Vista móvil</a> &nbsp; · &nbsp; <a href="android/README.md">Android</a> &nbsp; · &nbsp; <a href="docs/guia-tecnica.md">Guía técnica</a></p>
</div>

**Clima abre con el promedio de cuatro pronósticos para los próximos siete días.** Buscá una ciudad y vas a ver cómo cambian la temperatura, la lluvia y el viento cada tres horas. En **Comparar** podés ver cuánto coinciden los modelos y qué diferencias oculta el promedio.

[![Vista inicial de Formosa con el mapa de viento, el selector en Promedio y la tabla de tres horas](docs/img/por-hora.jpg)](docs/img/por-hora.jpg)

*Formosa, Argentina · Capturas del 21 de diciembre de 2026. [Consultá el pronóstico actualizado](https://lucasvicente-com-ar.github.io/Clima/).*

## Cómo se calcula el promedio

**Cada modelo tiene el mismo peso.** Para cada lugar, fecha y variable, Clima suma los valores disponibles y divide por la cantidad de modelos que aportaron ese dato. Si falta uno, calcula la media de los otros tres. Un cero cuenta. Un dato ausente se excluye.

[![Comparación de máximas y mínimas de los cuatro modelos, la referencia del SMN y la fila Promedio](docs/img/comparar.jpg)](docs/img/comparar.jpg)

### Un ejemplo real de la tabla

Mirá la última columna, **domingo 27**. Los cuatro modelos prevén lluvia, pero hay **9 °C de diferencia** entre la máxima más baja y la más alta.

| Modelo | Máxima | Mínima |
|:---|---:|---:|
| ECMWF | 29° | 24° |
| GFS | 24° | 20° |
| ICON | 33° | 24° |
| GEM | 26° | 24° |
| **Promedio** | **28 °C** | **23 °C** |

La máxima resulta de **(29 + 24 + 33 + 26) ÷ 4 = 28 °C**. La app calcula con los valores originales y redondea al mostrarlos. Las máximas y mínimas se promedian por separado.

> **¿Qué significa «2/4 con lluvia»?** Dos de los cuatro modelos prevén más de 0 mm en el día. Ese recuento mide coincidencia entre pronósticos. No equivale a un 50 % de probabilidad de lluvia.

<details>
<summary><strong>Cómo leer la lluvia, el viento, los íconos y los datos faltantes</strong></summary>

- **Lluvia / 3 h** suma las tres horas siguientes en cada modelo y promedia los acumulados completos. La columna de las 15 h cubre hasta las 18 h. El 0 indica un intervalo seco y «—» indica que falta el dato. Cada día muestra el acumulado diario de la vista Comparar para el modelo elegido o el promedio. Si los ocho tramos completos difieren del dato diario en más de 0,1 mm, el pie muestra ambos totales.
- **Viento y ráfagas** muestran velocidades medias entre modelos para la hora elegida. En la comparación diaria se promedian los máximos de viento a 10 m de altura.
- **Dirección** usa una media circular. Por ejemplo, 350° y 10° dan norte, 0°. Si los vectores se cancelan, aparece «—».
- **Estado del cielo** muestra la categoría más frecuente en la tabla horaria. En caso de empate se elige la categoría con el código más alto.
- **3/4 junto a un valor** indica que tres modelos aportaron ese dato. Es distinto del recuento diario «con lluvia».

</details>

## En el celular

<table>
<tr>
<th width="33%">Temperatura</th><th width="33%">Satélite IR</th><th width="33%">Viento</th>
</tr>
<tr>
<td><a href="docs/img/movil.jpg"><img width="100%" src="docs/img/movil.jpg" alt="Máxima de Formosa y evolución horaria de la temperatura"></a></td>
<td><a href="docs/img/satelite.jpg"><img width="100%" src="docs/img/satelite.jpg" alt="Nubosidad observada por GOES-Este con la hora de la imagen"></a></td>
<td><a href="docs/img/viento.jpg"><img width="100%" src="docs/img/viento.jpg" alt="Mapa de viento y velocidades máximas por modelo"></a></td>
</tr>
</table>

1. **Buscá tu ciudad.** La primera vez se abre Formosa. El navegador recuerda la última ciudad consultada si permite guardar datos.
2. **Tocá una de las siete fechas** para actualizar el mapa. En pantallas de menos de 1280 píxeles, la franja semanal muestra las máximas y mínimas y la tabla detalla el día elegido. En pantallas más anchas se ven los 56 intervalos de la semana.
3. **Cambiá de modelo** en el selector de *Por hora*. Elegí ECMWF, GFS, ICON o GEM para aislar un pronóstico. Volvé a *Promedio* para reunirlos.
4. **Ajustá la vista.** Tocá la unidad del viento para alternar entre km/h y nudos. El botón del mapa permite darle más espacio a la tabla.

### Qué muestra cada mapa

| Capa | Lectura |
|---|---|
| Temperatura | Máxima diaria en °C. La tabla horaria también incluye la sensación térmica. |
| Viento | Velocidad máxima diaria y dirección predominante. Las líneas animadas representan el flujo. |
| Lluvia → Pronóstico mm | Mapa continuo del acumulado de 24 horas de GEM a 15 km. La escala indica milímetros. La leyenda muestra la hora de inicio local y el valor del mapa en la ubicación seleccionada. |
| Lluvia → Satélite HD | GeoColor de GOES-Este, con color diurno y composición nocturna. Resolución nominal de la capa de 1 km. |
| Lluvia → IR 13 | Nubosidad observada por GOES-Este en el canal infrarrojo 13. La leyenda indica la hora de la imagen en Argentina. |

Al elegir **Lluvia** para hoy se abre Satélite HD. Cambiá a **IR 13** para ver el infrarrojo. La selección se mantiene durante la sesión. Cada capa usa su propia hora de captura. La versión HD puede consumir más datos. El visor ajusta la resolución al zoom y al tamaño de pantalla, con un máximo de 40 teselas por imagen. El reproductor busca siete imágenes separadas por diez minutos. Si falta alguna, busca hasta dos tomas anteriores y marca los saltos de tiempo junto a la hora real. Podés pausar la animación y recorrer las tomas con la barra de tiempo. Si falta una imagen completa, el visor la omite, indica cuántas recibió y vuelve a intentar la descarga.

**Avisos de tormenta del SMN (Argentina)**

El botón **SMN** muestra el número de zonas con avisos a corto plazo en el país. Al tocar una zona, el mapa vuelve a hoy y la encuadra. El borde marca el polígono publicado por el SMN. Los avisos actuales son independientes de la hora del satélite y se ocultan en los días futuros. El asterisco indica datos incompletos y la raya indica que la fuente no pudo actualizarse.

El HTML consulta [el servicio de avisos](https://clima.lucasvicente.chatgpt.site/avisos) cada tres minutos. El servicio lee el [canal CAP del SMN](https://ssl.smn.gob.ar/feeds/CAP/avisocortoplazo/rss_acpCAP.xml) (CC BY 4.0). Se ocultan datos de más de 15 minutos. Cuando el campo de emisión apunta al futuro respecto del RSS y coincide con la fecha UTC del archivo, se usa esa referencia UTC y la duración informada. Consultá siempre el [SMN](https://www.smn.gob.ar/alertas) para confirmar la vigencia.

En **Pronóstico mm**, el mapa utiliza la grilla de GEM de GeoMet. El marcador y la tabla mantienen el promedio de Open-Meteo o el modelo seleccionado. Pueden diferir de la capa por la fuente, la hora de actualización y la resolución. Para Formosa el acumulado comienza a medianoche. En otras zonas se usa el intervalo de tres horas más cercano a la medianoche local. El zoom amplía la misma grilla y conserva la ubicación de las zonas de lluvia.

Para ver cuánta lluvia se espera, tocá **Pronóstico mm**. El infrarrojo muestra nubes y no mide la precipitación en superficie.

## Argentina y Paraguay

[![Vista regional con el detalle del SMN para Formosa Aero y el pronóstico de la DMH para Asunción](docs/img/regional.jpg)](docs/img/regional.jpg)

En **Regional** podés seleccionar una estación argentina y una localidad paraguaya de forma independiente. Tocá una fecha para consultar los valores por hora del **Servicio Meteorológico Nacional** o el texto de la **Dirección de Meteorología e Hidrología** de Paraguay.

Cuando hay una coincidencia local, **Comparar** agrega una fila de referencia. El SMN aporta datos de su modelo numérico y la DMH aporta temperaturas. **Ambas fuentes quedan fuera del promedio** de ECMWF, GFS, ICON y GEM.

## Cómo usar Clima

| Versión | Acceso |
|---|---|
| GitHub Pages | [Abrir el HTML en el navegador](https://lucasvicente-com-ar.github.io/Clima/). Las consultas se hacen directamente a los proveedores. |
| Web con servidor | [Abrir la versión con servidor](https://clima.lucasvicente.chatgpt.site) para consultar las fuentes regionales si el navegador bloquea la conexión directa. |
| HTML portátil | [Abrir index.html en GitHub](index.html), descargar el archivo original y abrirlo en el navegador. Requiere Internet. Las consultas regionales pueden estar restringidas por el navegador. |
| Android | [Generar la APK con Android Studio](android/README.md). La aplicación carga la versión con servidor en WebView. |
| Servidor local | Con Node.js 22 o superior, ejecutá los comandos de abajo y abrí [127.0.0.1:8787](http://127.0.0.1:8787). |

```sh
git clone https://github.com/lucasvicente-com-ar/Clima.git
cd Clima
npm test
npm start
```

[Guía técnica y resolución de problemas](docs/guia-tecnica.md) · [Historial de cambios](CHANGELOG.md) · [Cómo contribuir](CONTRIBUTING.md)

## Créditos

**Idea y dirección del proyecto** · [Lucas M. Vicente](https://github.com/lucasvicente-com-ar)

### Fuentes de datos y cartografía

- **Modelos y localidades** · [Open-Meteo](https://open-meteo.com/) y [GeoNames](https://www.geonames.org/).
- **Pronósticos regionales** · [SMN Argentina](https://www.smn.gob.ar/) y [DMH Paraguay](https://www.meteorologia.gov.py/pronostico/).
- **Mapa de precipitación** · [Environment and Climate Change Canada, MSC GeoMet, GDPS](https://eccc-msc.github.io/open-data/en/msc-data/nwp_gdps/readme_gdps-geomet/). [Licencia de Gobierno Abierto de Canadá](https://open.canada.ca/en/open-government-licence-canada).
- **Satélite** · NOAA GOES-Este a través de [NASA GIBS](https://www.earthdata.nasa.gov/gibs).
- **Mapas** · © [Colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright) y [Leaflet](web/Leaflet-LICENSE.txt).
