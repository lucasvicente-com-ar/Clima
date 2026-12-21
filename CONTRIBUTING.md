# Cómo contribuir a Clima

Para informar un error, indicá la localidad, la fecha y hora de consulta, el dispositivo, la vista y el modelo elegido. Incluí el mensaje que apareció y los pasos para reproducirlo. Si adjuntás una captura, ocultá los datos privados.

## Preparar un cambio

1. Creá una rama para el cambio y modificá las fuentes en `web/`, `worker/`, `scripts/` o `android/`.
2. Ejecutá `npm test`. Si modificaste las consultas, ejecutá también `npm run test:live` con conexión a Internet.
3. Si cambiaste la interfaz o los procesadores regionales, ejecutá `npm run portable` y revisá el HTML generado.
4. Probá las vistas **Por hora**, **Comparar** y **Regional** en escritorio y celular. Comprobá la semana completa sin desplazamiento horizontal, las tres capas del mapa y el cambio entre Promedio y un modelo individual.
5. Abrí una solicitud de cambios con el resultado de las pruebas y capturas cuando corresponda. Excluí credenciales, claves de firma, archivos locales y binarios compilados.

[Guía técnica](docs/guia-tecnica.md) · [Android](android/README.md) · [Inicio](README.md)
