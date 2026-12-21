# Clima para Android

La aplicación abre https://clima.lucasvicente.chatgpt.site dentro de Android WebView. Requiere conexión a Internet, Android 8.0 o posterior y una versión actualizada de Android System WebView. Las preferencias de la ciudad se guardan en el dispositivo. El sitio sigue alojado por separado.

## Generar una APK en Windows

1. Descomprimí el ZIP y abrí la carpeta android en Android Studio.
2. Instalá Android SDK Platform 35 desde SDK Manager. Usá JDK 17 para Gradle y esperá a que termine la sincronización.
3. Abrí la terminal de Android Studio en la carpeta android. En PowerShell ejecutá ` .\gradlew.bat assembleDebug `.
4. Buscá el archivo en `app/build/outputs/apk/debug/app-debug.apk`.

Para instalar en un dispositivo conectado por USB con depuración habilitada, usá el botón Run de Android Studio.

## Versión para distribuir

En Build → Generate Signed Bundle / APK elegí APK para instalación directa o Android App Bundle para Google Play. Elegí el módulo app, creá un almacén de claves propio, guardalo fuera del proyecto y conservá una copia de respaldo protegida. Seleccioná release. Para futuras actualizaciones usá la misma identidad de firma y aumentá versionCode en app/build.gradle.

La APK de prueba original tiene el identificador com.lucasvicente.clima.prueba y una firma temporal. La versión debug usa com.lucasvicente.clima.debug y la versión release usa com.lucasvicente.clima. Se instalan por separado. El ZIP no contiene claves privadas.

## Cambios y pruebas

Los cambios publicados en la web aparecen al recargar la app. Para cambiar el dominio, editá HOME en app/src/main/java/com/lucasvicente/clima/MainActivity.java y volvé a compilar. Probá en el teléfono la búsqueda de ciudades, las tres capas, el modo horizontal, el teclado, la recuperación tras perder la conexión y los enlaces externos antes de distribuir.

## Créditos

**Idea y dirección del proyecto** · [Lucas M. Vicente](https://github.com/lucasvicente-com-ar)

[Fuentes de datos y cartografía](../README.md#fuentes-de-datos-y-cartografía)
