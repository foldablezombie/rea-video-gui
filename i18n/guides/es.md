# rea-video-gui 0.2 · Guía de uso

[← README](../README_es.md)

[English](en.md) · [한국어](ko.md) · [日本語](ja.md) · [简体中文](zh.md) · [Русский](ru.md) · **Español** · [Português](pt.md) · [Français](fr.md) · [Deutsch](de.md) · [Tiếng Việt](vi.md) · [বাংলা](bn.md) · [Türkçe](tr.md)

Edita vídeos y análisis de REA Video en tu equipo y guarda instrucciones por plano para un agente. El paquete incluye Python, Pillow, PyYAML. No necesitas cuenta, clave API ni instalar REA Video o Capsule Cinema.

Descarga el archivo de tu sistema en [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2). Extráelo por completo y deja el ejecutable junto a las carpetas incluidas. Instala [FFmpeg](https://ffmpeg.org/download.html) con FFprobe y añade ambos comandos al PATH.

## Inicio

Extrae el paquete completo, conserva su estructura y abre el editor en su ventana propia de Tauri 2.

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.2-linux-x64.tar.gz
cd rea-video-gui-0.2-linux-x64
./rea-video-gui
```

Guarda antes de cerrar y pulsa **⏻** para salir. En Mac, vuelve a la ventana desde el Dock.

Al iniciar se elige el primer idioma compatible según las preferencias del navegador. pt-BR usa portugués y zh-TW chino simplificado. Si falla la detección, se usa inglés. Guarda antes de elegir otro idioma o Auto. La elección afecta a esta pestaña y a las nuevas guías. Conserva el texto introducido y el análisis.

## Abrir proyecto

Suelta una carpeta en la pantalla inicial o en el diálogo de apertura. La aplicación abre el original sin copiarlo. Si hay varias opciones, elige una y pulsa **Abrir**.

Usa el mismo origen y destino para recuperar el historial. En el navegador, arrastrar sigue creando una copia en `imports/`. Conserva las copias anteriores y sus historiales separados.

- MP4, MOV, M4V y WebM dependen del navegador. Se recomienda MP4 con H.264 y AAC. Sin datos de planos, el vídeo se abre como un solo plano.
- REA requiere `VIDEO.md` o `package/VIDEO.md` v1 y el original. Lee `video/shots/01.md` o el `work/ref.json` correspondiente y `remake/intent.yaml`. Los vídeos base alternativos deben coincidir en resolución, frecuencia y número de fotogramas.
- Se busca en `output/flow`, `flow`, `out` y `output`, en ese orden. Junto al vídeo, `timeline.json` puede contener una lista de planos con `start` y `duration` en segundos y duración total coincidente.

## Edición y exportación

1. En `Ajustes` elige conservar, cambiar o quitar cada uno de los 15 elementos. Describe los cambios. En `Reparto` indica los nombres originales y nuevos y adjunta una referencia.
2. Elige un plano o arrastra para marcar un tramo. En `Escena` escribe reparto, objetos, acción, diálogo y efectos. Por ejemplo, entre los segundos 2 y 4, el personaje recoge espuma de jabón con ambas manos.
3. Revisa `Claves`, indica el estado y copia las instrucciones de imagen y vídeo desde `Guion IA`. Compara en paralelo, con cortinilla o superposición. Pulsa `Guardar guía`. La app no sube archivos ni llama a servicios de generación.
4. En `Medios` cambia imagen y sonido por separado, ajusta el volumen y elige `Exportar tramo a MP4` o `Renderizar y verificar`. Solo el montaje de medios afecta al MP4. Adjunta PNG/JPG, MP4/MOV o WAV/MP3/M4A de hasta 150 MB por archivo. Se completa con el último fotograma o silencio. Se comprueban fotogramas, resolución, frecuencia, duración de audio y decodificación.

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
| Guardar guía | Ctrl+S | ⌘S |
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

`Descargar JSON` → `downloads/` · 0.2

## Del análisis de REA Video al montaje con Capsule Cinema

![Plano 11 en paralelo con el inspector REA y la línea de tiempo multipista](../assets/editor.png)

*v0.1* · Selecciona un plano a la izquierda para leer el análisis REA a la derecha. Compara las imágenes en el centro y delimita el cambio en las pistas inferiores.

1. Con [REA Video](https://github.com/JuneYaooo/rea-video), ejecuta `rea-video decompose ref.mp4 -o episode/package --lang en`. Si ya tienes el análisis, abre `episode` y elige REA Video. Conserva `VIDEO.md`, el vídeo original correspondiente, `video/shots/` y `breakdown.json`.
2. Mantén el estilo, el encuadre y el ritmo. Reserva `swaps` para cambios de reparto en toda la obra. Entre los segundos 20 y 29, sustituye la galleta por espuma de champú en P1. En M1 indica que el cachorro pasa la espuma y la oveja masajea la cabeza del gato. Revisa la postura en K1.
3. Pulsa **Guardar guía** y luego **Historial → Copiar petición al agente**. Envía al agente las rutas de `HANDOFF.md` y del análisis. Pide primero una propuesta de fotogramas clave y el número de llamadas. `adapt.at` indica el inicio. El límite final figura en el `edit.json` de esa versión.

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
