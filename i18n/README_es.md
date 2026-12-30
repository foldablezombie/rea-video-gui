# <img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui 0.2

[English](../README.md) · [简体中文](README_zh.md) · [Русский](README_ru.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · **Español** · [Português](README_pt.md) · [Français](README_fr.md) · [Deutsch](README_de.md) · [Tiếng Việt](README_vi.md) · [বাংলা](README_bn.md) · [Türkçe](README_tr.md)

## Cambia un plano sin tocar el resto del montaje.

Abre un vídeo o un análisis de REA Video y marca un tramo en la línea de tiempo. Escribe indicaciones para un agente de IA o monta tus propios clips y pistas de audio. Para editar en local no necesitas cuenta ni clave de API.

**[Descargar ejemplo · ZIP](assets/sample/Sail.zip)**　·　[Ver el resultado · MP4](assets/sample/Sail-edit.mp4)　·　[Guía de uso](guides/es.md)

![A la izquierda, el original. A la derecha, la edición. Solo se hace de noche entre los segundos 2 y 4 de un total de seis.](assets/sail.gif)

*A la izquierda, el original. A la derecha, la edición. Solo se hace de noche entre los segundos 2 y 4 de un total de seis.*

## Instalación y arranque

Descarga el archivo de tu sistema en [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2). Extráelo por completo y deja el ejecutable junto a las carpetas incluidas. Instala [FFmpeg](https://ffmpeg.org/download.html) con FFprobe y añade ambos comandos al PATH.

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui`

## Inicio rápido · Convierte el segundo plano en una escena nocturna

1. Descomprime el ZIP de ejemplo y arrastra la carpeta **Daylight** a la ventana de la aplicación. Si aparece una lista, elige `Sail.mp4` y pulsa `Abrir`.
2. Selecciona **02 Open water** a la izquierda. En `Escena`, rellena `Objetos` y `Acción` como en el ejemplo.
   - **P1** · Luna creciente y estrellas
   - **M1** · Mantén el rumbo del velero. Haz que sea de noche solo en el segundo plano.
3. En `Medios` → `Sustituir vídeo`, elige `Night.mp4` del ZIP. Usa `Comparar` para comprobar que el velero ocupa la misma posición en ambas vistas.
4. Pulsa `Guardar guía` para guardar las indicaciones. Para crear el MP4, usa `Medios` → `Renderizar y verificar`.

![Comparación del original con el clip nocturno y pistas de objetos y acción entre los segundos 2 y 4](assets/editor-es.png)

**Verificación del ejemplo**　960 × 540 · 24 fps · [Informe de verificación](assets/sample/check.json)

Se sustituyeron los fotogramas 48 a 95 de un total de 144. El vídeo y el audio duran seis segundos y superaron la prueba de decodificación. El ejemplo es silencioso.

## ¿Qué puedes cambiar?

| Objetivo | Cómo hacerlo |
| --- | --- |
| Cambiar al protagonista en toda la obra | Indica los dos nombres y añade una imagen de referencia en `Reparto`. |
| Dirigir una acción puntual | Describe los objetos en P1 y la acción en M1. Revisa los fotogramas clave en K1. |
| Cambiar solo el sonido | Adjunta el audio en `Medios` y ajusta el volumen del tramo en A1. |

## Encargar el trabajo a un agente de IA

Basta con un MP4. Si ya tienes un análisis de [REA Video](https://github.com/JuneYaooo/rea-video), abre el paquete con `VIDEO.md` y el original. Si necesitas clips nuevos, puedes producirlos aparte con [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema).

| 01 · Análisis | 02 · Indicaciones | 03 · Producción | 04 · Montaje y revisión |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

Tras guardar, elige `Historial` → `Copiar petición al agente`. Envía la ruta copiada con una petición como esta.

> Lee HANDOFF.md y el edit.json de la misma versión. Resume los cambios del segundo plano. Conserva el original y enséñame primero ambos empalmes y los fotogramas clave pendientes. Espera mi autorización antes de subir archivos o iniciar una generación de pago.

**Archivos de ejemplo**　[HANDOFF.md](assets/sample/es/HANDOFF.md) · [edit.json](assets/sample/es/edit.json) · [remake/intent.yaml](assets/sample/es/remake/intent.yaml)

Las rutas se han simplificado. Para producir el vídeo usa tus propios archivos guardados.

## Preguntas frecuentes

### ¿Por qué el texto no cambia el MP4?

El texto y los fotogramas clave son instrucciones. La aplicación no genera vídeos ni sube archivos. Adjunta un clip para cambiar la imagen.

### ¿Se copia la carpeta al arrastrarla?

La aplicación de escritorio 0.2 abre el original. El navegador copia los archivos en `imports/`. Para abrir el original, usa `Examinar…`.

### ¿Cómo retomo una edición?

Abre el mismo original con el mismo destino. Para una copia de 0.1, abre su carpeta en `imports/`. Conserva los adjuntos, ya que el JSON solo guarda referencias.

### ¿Por qué veo un solo plano?

Sin datos de corte, el vídeo entero es un plano. Marca un tramo o coloca `timeline.json` junto al vídeo como en el ejemplo.

### ¿Cómo diagnostico un problema?

Ejecuta el lanzador con `--self-test`. Al informar de un fallo, indica el sistema, la versión, los pasos y el mensaje de error. Elimina las rutas privadas y la URL local.

---

**[Atajos, almacenamiento y compilación](guides/es.md)** · [Componentes de terceros](../THIRD_PARTY.md)

`Guardar guía`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang es` · `--project` · `--self-test` · `--no-browser`
