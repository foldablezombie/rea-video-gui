# rea-video-gui 0.4.10 · Guía de uso

[← README](../README_es.md)

[English](en.md) · [한국어](ko.md) · [日本語](ja.md) · [简体中文](zh.md) · [Русский](ru.md) · **Español** · [Português](pt.md) · [Français](fr.md) · [Deutsch](de.md) · [Tiếng Việt](vi.md) · [বাংলা](bn.md) · [Türkçe](tr.md)

## Guía visual

**[Descargar ejemplo · ZIP](../assets/sample/Sail.zip)**

### 1 · Open water · 2–4 s

Descomprime el ZIP de ejemplo y arrastra la carpeta **Daylight** a la ventana de la aplicación. Si aparece una lista, elige `Sail.mp4` y pulsa `Abrir`.

Selecciona **Open water** a la izquierda. En **Escena**, comprueba el tramo de 2 a 4 segundos y escribe los objetos y la acción.

[![Escena · Open water · 2–4 s · Objetos / Acción](../assets/scene-es.png)](../assets/scene-es.png)

### 2 · Señalar

Pulsa **◎ Señalar** bajo el vídeo y rodea el sol. El círculo señala el objetivo y no hace falta rellenarlo.

**Qué sustituir** · Sol　→　**Sustituir por** · Luna creciente

> Cambia el sol por una luna creciente y añade estrellas. Mantén el rumbo del barco.

[![Señalar · Sol → Luna creciente · 2–4 s](../assets/sketch-es.png)](../assets/sketch-es.png)

### 3 · Revisar solicitud

Marca solo la capa que quieres enviar y pulsa **Pedir al agente**. Revisa la instrucción y el tramo de 2 a 4 s. Pulsa **Preparar cambios**. Los cambios pendientes se guardan como versión.

[![Revisar solicitud · Sol → Luna creciente · 2–4 s](../assets/review-es.png)](../assets/review-es.png)

**Pedir al agente** → **Preparar cambios** → **Copiar**

Selecciona el tramo, escribe la instrucción y revisa las capas marcadas. Pega el texto y la ruta de `request.json` en un asistente de escritorio con acceso a la carpeta del proyecto y envíalos. Copiar no envía nada.

### 0.4.10 · Acciones rápidas `⌘K / Ctrl+K`

Abre **☰** para acceder a los ajustes, el reparto, la producción avanzada y el historial. Selecciona una capa a la izquierda, marca el vídeo con las herramientas de abajo y escribe las instrucciones a la derecha. Usa **•••** para aplicar o cancelar.

**Guardar versión** `⌘S / Ctrl+S` · ☑ **Pedir al agente** → `request.json` · **Solicitudes y resultados**

**Todo el tramo** · La selección en grupo añade capas del vídeo actual. Selecciona las de otros vídeos por separado y confírmalas antes de copiar. Vuelve a abrir la solicitud para comparar el resultado recibido.

Al iniciar la aplicación o abrir una carpeta aparece el selector del sistema. En Mac puedes elegir vídeos y carpetas en la misma ventana. Cancela al inicio o pulsa **▾** para elegir un vídeo, abrir proyectos recientes, arrastrar carpetas o cambiar la ubicación de guardado.

Edita vídeos y análisis de REA Video en tu equipo y guarda instrucciones por plano para un agente. El paquete incluye Python, Pillow, PyYAML. No necesitas cuenta, clave API ni instalar REA Video o Capsule Cinema.

Descarga el archivo de tu sistema en [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases). Extráelo por completo y deja el ejecutable junto a las carpetas incluidas. Instala [FFmpeg](https://ffmpeg.org/download.html) con FFprobe y añade ambos comandos al PATH.

Selecciona una unidad de la pista G para ver el análisis REA. Elige modelo y receta en Producción y revisa los cambios con Dry Run. Puedes asignar por separado el primer y el último fotograma.

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[Control local](../../AGENTS.md)** · Activar control → Copiar ID de sesión  
Un agente de este equipo puede leer los fotogramas y el estado del proyecto, editar bocetos y guardar cambios. La interacción manual pausa la automatización. La sesión termina al cambiar de proyecto o tras 15 minutos sin solicitudes.

**⚙ Preferencias** · macOS `⌘,` · Windows / Linux `Ctrl+,`

General · Idioma de la interfaz · Atajos de teclado · Boceto · Línea de tiempo · Instrucciones del agente

El agente elige las habilidades y el método por defecto. Puedes asignarlas por etapa en Preferencias. Para una edición parcial o una producción, se copian una instrucción breve y la ruta de `request.json`, que contiene el alcance, las referencias y las aprobaciones necesarias.

## Solicitudes · 0.4.10

Ejecuta la solicitud en el cliente de escritorio. `$rea-video` analiza y revisa el original. `$capsule-cinema` reutiliza los resultados. Cuando llegue `complete.json`, revisa los informes y los archivos que faltan en Análisis y guarda el ZIP.

En **Solicitudes y resultados**, agrupa capas de varios fotogramas o escribe una instrucción. Importa los elementos elegidos, compara y aprueba o rechaza el resultado. Restaura el estado anterior en el historial.

**Importar plan** → [review-plan.json](../assets/sample/review-plan.json) · **Comparar resultados** → **Historial de revisión**

La aprobación del vídeo sustituye los fotogramas completos del intervalo. Se conserva el audio.

## 0.4.10 · D / X / Enter

**Añadir cambio** · **Propiedades** · **Rango del cambio** · **Rango de trabajo** · **Ocultar pistas vacías**

El proyecto se abre en un solo lienzo. Arrastra sobre la tira de fotogramas para elegir un intervalo. **D** selecciona el lápiz y **Esc** desactiva la herramienta sin borrar trazos. Pulsa una tarjeta para retomar la capa. Tras aplicar o copiar los cambios seleccionados puedes seguir dibujando. Cancelar descarta solo los cambios desde la última aplicación.

Ajusta el pincel con **Option/Alt + rueda** o **[ / ]**. Arrastra el número para moverlo y haz clic en un espacio vacío para cerrar la nota. La vista previa final guarda los cambios pendientes.

**B** Lápiz · **E** Borrador · **P** Polígono · **M** Pincel de movimiento · **T** Texto

**V** Seleccionar · **X** Sustituir · **Shift+B** Añadir · **Shift+E** Eliminar · **Shift+P** Proteger · **Shift+M** Acción · **Shift+T** Nota

**Avanzado** → **L** Lazo · **P** Polígono · **Space** Desplazar · **▦** Guion gráfico

Cambios → Seleccionar todo → Copiar selección → Vista previa de la copia → Copiar

`sketches/<id>/directions.json` · `CHANGES.md` · `changes.json` · `changes/<stage>.json`

### Enviar solo los cambios del boceto

**Historial → Cambios → versión → Boceto → Solicitud personalizada**

Edita **Solicitud personalizada**, revisa **Vista previa de la copia** y pulsa **Copiar solicitud**. Se copian la solicitud estándar, tu texto y la ruta. El texto se guarda localmente por proyecto y etapa.

```text
{project} · {stage} · {units}
Modifica solo los intervalos de los bocetos revisados. Conserva el estilo y los personajes. Muéstrame los fotogramas clave revisados y espera mi aprobación antes de subir material a Google Flow o generar vídeo.
```

Al copiar se guarda el texto para este proyecto y etapa. Déjalo vacío para copiar solo la solicitud estándar.

`{project}` → Remake257 · `{stage}` → Boceto · `{units}` → G7, G8, G9, G10 · `{version}` → 20261230-105000-123456

El texto nuevo o modificado en **Dirección** aparece en `note` dentro de `changes/sketch.json`. Las notas sin cambios pueden omitirse. Repite las condiciones esenciales en el chat. Se copia la ruta y el agente necesita acceso al archivo y a la versión de referencia.

### Dar instrucciones por escrito sin dibujar

Indica una ruta del proyecto accesible para el agente, el intervalo, la acción, qué conservar y qué mostrar primero.

```text
En Remake257, sustituye las galletas por espuma de champú del segundo 20 al 29. El cachorro hace espuma y Maru masajea el cuero cabelludo del gato. Conserva el estilo, los personajes, el encuadre y los demás planos. Enséñame los fotogramas clave y espera mi aprobación antes de subir archivos o generar vídeo.
```

## Inicio

Extrae el paquete completo, conserva su estructura y abre el editor en su ventana propia de Tauri 2.

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.4.10-linux-x64.tar.gz
cd rea-video-gui-0.4.10-linux-x64
./rea-video-gui
```

Guarda antes de cerrar y pulsa **⏻** para salir. En Mac, vuelve a la ventana desde el Dock.

El idioma elegido se conserva. El modo automático sigue las preferencias del navegador y usa inglés si no hay coincidencias. Guarda antes de cambiar.

## Abrir proyecto

Suelta una carpeta en la pantalla inicial o en el diálogo de apertura. La aplicación abre el original sin copiarlo. Si hay varias opciones, elige una y pulsa **Abrir**.

Usa el mismo origen y destino para recuperar el historial. En el navegador, arrastrar sigue creando una copia en `imports/`. Conserva las copias anteriores y sus historiales separados.

- MP4, MOV, M4V y WebM dependen del navegador. Se recomienda MP4 con H.264 y AAC. Sin datos de planos, el vídeo se abre como un solo plano.
- REA requiere `VIDEO.md` o `package/VIDEO.md` v1 y el original. Lee `video/shots/01.md` o el `work/ref.json` correspondiente y `remake/intent.yaml`. Los vídeos base alternativos deben coincidir en resolución, frecuencia y número de fotogramas.
- Se busca en `output/flow`, `flow`, `out` y `output`, en ese orden. Junto al vídeo, `timeline.json` puede contener una lista de planos con `start` y `duration` en segundos y duración total coincidente.

## Edición y exportación

1. En `Ajustes` elige conservar, cambiar o quitar cada uno de los 15 elementos. Describe los cambios. En `Reparto` indica los nombres originales y nuevos y adjunta una referencia.
2. Elige un plano o arrastra para marcar un tramo. En `Escena` escribe reparto, objetos, acción, diálogo y efectos. Por ejemplo, entre los segundos 2 y 4, el personaje recoge espuma de jabón con ambas manos.
3. Revisa `Claves`, indica el estado y copia las instrucciones de imagen y vídeo desde `Guion IA`. Compara en paralelo, con cortinilla o superposición. Pulsa `Guardar versión`. La app no sube archivos ni llama a servicios de generación.
4. En `Cambiar vídeo/audio` cambia imagen y sonido por separado, ajusta el volumen y elige `Exportar tramo a MP4` o `Renderizar y verificar`. Solo el montaje de medios afecta al MP4. Adjunta PNG/JPG, MP4/MOV o WAV/MP3/M4A de hasta 150 MB por archivo. Se completa con el último fotograma o silencio. Se comprueban fotogramas, resolución, frecuencia, duración de audio y decodificación.

### Línea de tiempo · Atajos de teclado

Se muestran minutos, segundos y fotogramas. Se excluye el fotograma final. R es de solo lectura. Arrastra bloques para moverlos y bordes para recortar. No se permiten solapamientos por pista. El bloqueo impide editar y la desactivación excluye la pista de la guía y del vídeo.

**R** Original REA · **V1** Vídeo · **C1** Reparto · **P1** Objetos · **M1** Acción · **K1** Claves · **T1** Diálogo · **S1** Efectos · **A1** Audio

| Editar | Windows / Linux | macOS |
| --- | --- | --- |
| Reproducir / parar | Space | Space |
| Fotograma anterior / siguiente | ← → | ← → |
| Retroceder / parar / reproducir | J K L | J K L |
| Primer / último fotograma | I O | I O |
| Reproducir selección | / | / |
| Dividir | Ctrl+B | ⌘B |
| Duplicar | Ctrl+D | ⌘D |
| Deshacer | Ctrl+Z | ⌘Z |
| Rehacer | Ctrl+Shift+Z | ⇧⌘Z |
| Guardar versión | Ctrl+S | ⌘S |
| Eliminar bloque | Delete / Backspace | Delete / Backspace |
| Ajustar a bordes | S | S |
| Acercar / alejar | + / − | + / − |
| Ajustar | 0 | 0 |
| Atajos de teclado | Shift+/ | Shift+/ |

Esc sale del campo de texto. Repite J o L para alcanzar 4×. Mantén Alt u Opción al arrastrar para omitir el ajuste magnético.

## Historial

Vuelve a usar el mismo original y destino para abrir la última versión. La ruta predeterminada es `projects/<id>`. Una ubicación propia usa `rea-video-gui/<id>` sin mover el historial. Conserva los originales y adjuntos, pues el JSON solo los referencia.

| OS | Guardar en |
| --- | --- |
| macOS | `~/Library/Application Support/rea-video-gui` |
| Windows | `%LOCALAPPDATA%\rea-video-gui` |
| Linux | `$XDG_DATA_HOME/rea-video-gui` / `~/.local/share/rea-video-gui` |

Entrega al agente el último `HANDOFF.md`. Cada `exports/<version>/` contiene guía, `edit.json` y `remake/intent.yaml` con swaps y adapt. `adapt.at` indica el inicio. Consulta el final y los fotogramas en edit.json. Una acción nueva sustituye las anteriores que empiezan en su tramo. Los adjuntos están en `assets/` y el MP4 y JSON de verificación en `renders/`.

Abre otra versión o importa JSON en `Historial`. Guardar crea una versión nueva. Si se ha guardado en otra ventana, descarga el JSON antes de recargar.

`Descargar JSON` → `downloads/` · 0.4.10

## Del análisis de REA Video al montaje con Capsule Cinema

[![rea-video-gui 0.4.8 · Comparación del original con el clip nocturno y pistas de objetos y acción entre los segundos 2 y 4](../assets/editor-es.png)](../assets/editor-es.png)

Pulsa **Multipista** abajo y elige **Comparar** sobre el vídeo. A la izquierda aparece el original y a la derecha el clip de sustitución.

1. Con [REA Video](https://github.com/JuneYaooo/rea-video), ejecuta `rea-video decompose ref.mp4 -o episode/package --lang en`. Si ya tienes el análisis, abre `episode` y elige REA Video. Conserva `VIDEO.md`, el vídeo original correspondiente, `video/shots/` y `breakdown.json`.
2. Mantén el estilo, el encuadre y el ritmo. Reserva `swaps` para cambios de reparto en toda la obra. Entre los segundos 20 y 29, sustituye la galleta por espuma de champú en P1. En M1 indica que el cachorro pasa la espuma y la oveja masajea la cabeza del gato. Revisa la postura en K1.
3. Pulsa **Guardar versión** y luego **Historial → Copiar petición al agente**. Envía al agente las rutas de `HANDOFF.md` y del análisis. Pide primero una propuesta de fotogramas clave y el número de llamadas. `adapt.at` indica el inicio. El límite final figura en el `edit.json` de esa versión.

Para hacerlo a mano, copia todo el paquete a una carpeta nueva. En la raíz de [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) activa el entorno de Python 3.12 y comprueba que `rea-video` esté en PATH. En macOS o Linux, ajusta `PKG` a la carpeta que contiene la copia de `VIDEO.md`.

```sh
PKG="/absolute/path/to/episode-v2/package"
python scripts/video_package.py check "$PKG" &&
python scripts/remake_reference.py start "$PKG" -o "${PKG%/*}/brief"
```

Revisa `brief/remake_brief.md` y `brief/recipe_options.md`. Para el flujo general, integra el `remake/intent.yaml` exportado en `$PKG/remake/intent.yaml` y comprueba las rutas de las imágenes. El editor conserva el análisis original.

```sh
rea-video plan "$PKG" &&
python scripts/remake_reference.py prepare "$PKG" &&
python scripts/remake_reference.py run "$PKG/remake/jobs.json" --dry-run
```

`--dry-run` solo enumera tareas. Una unidad puede abarcar varios planos. Tras aprobar el alcance y el coste, sustituye esa opción por un ID real como `--only G2` para probar una unidad. Si ya tienes los clips, asigna sus rutas absolutas a los números de plano en `remake/mine.json`.

```sh
python scripts/remake_reference.py assemble "$PKG"
```

Busca planos provisionales en `remake/status.md`, comprueba la continuidad en `remake/compare.mp4` y escucha el audio original en `remake/remake.mp4`.

## Código fuente, terminal y compilación

Usa Python 3.12, FFmpeg y FFprobe desde la raíz. Se admiten `--version`, `--self-test` (vídeo de prueba y HTTP), `--lang` (este inicio), `--project "/absolute/path"` (un resultado) y `--no-browser` (mostrar URL). En Mac usa `rea-video-gui.app/Contents/MacOS/rea-video-gui`. Define `REA_GUI_DATA` para los datos. Traducciones en `app/locales.json`.

```sh
python -m pip install -r requirements.txt
python -B -X utf8 app/launch.py --self-test
python -B -X utf8 -m unittest discover -s tests -v
python -B -X utf8 app/launch.py --lang es
```

`--lang`　`auto` · `en` · `zh` · `ru` · `ja` · `ko` · `es` · `pt` · `fr` · `de` · `vi` · `bn` · `tr`

Instala Rust estable y los [requisitos de Tauri](https://v2.tauri.app/start/prerequisites/). Compila en el sistema de destino.

```sh
python packaging/build.py windows-x64
python packaging/build.py linux-x64
python packaging/build.py macos-arm64
```

[THIRD_PARTY.md](../../THIRD_PARTY.md)
