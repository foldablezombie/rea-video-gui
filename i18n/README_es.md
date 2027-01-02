<div align="center"><h1><img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui</h1>

[English](../README.md) | [한국어](README_ko.md) | [简体中文](README_zh.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | **Español** | [Português](README_pt.md) | [Français](README_fr.md) | [Deutsch](README_de.md) | [Tiếng Việt](README_vi.md) | [বাংলা](README_bn.md) | [Türkçe](README_tr.md)

## Cambia lo que quieras. Conserva lo que te gusta.

Dibuja sobre el vídeo para marcar qué cambiar y qué proteger. Compara las versiones y aplica solo la parte que apruebes.

**Tu suscripción de IA puede ahorrarte mucho frente a una API de pago por uso.**<br>
Puedes repetir el análisis de una toma y pedir cambios en tu aplicación de IA de escritorio sin cargos adicionales de API dentro de los límites de tu plan. Generar vídeo puede tener un coste aparte.

[**▶ Ver la animación de 20 s (inglés)**](assets/approve-en.mp4) · [Probar el ejemplo](assets/sample/Sail.zip) · [Comparar costes de suscripción y API](README_es.md#subscription)

[**v0.4.10**](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.4.10) · [macOS (Apple Silicon)](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-macos-arm64.zip) · [Windows x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-windows-x64.zip) · [Linux x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-linux-x64.tar.gz)

[![rea-video-gui 0.4.8 · Comparación del original con el clip nocturno y pistas de objetos y acción entre los segundos 2 y 4](assets/editor-es.png)](assets/editor-es.png)

**Una interfaz gráfica dedicada a [REA Video](https://github.com/JuneYaooo/rea-video) y [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)**

Recrea un vídeo con la suscripción de IA que ya tienes. Este editor independiente abre el desglose de REA Video en la línea de tiempo. Marca qué cambiar y qué proteger y envía las instrucciones a Capsule Cinema a través de tu agente de IA de escritorio.

[**Comparativa de editores de vídeo con IA**](README_es.md#compare) · [¿Por qué aprovechar tu suscripción?](README_es.md#subscription) · [Guía visual](README_es.md#walkthrough)

</div>

Para instalarlo, envía esta línea a un agente de IA que pueda instalar programas en tu equipo.

```text
Instala https://github.com/foldablezombie/rea-video-gui en mi equipo. Instala también las tres habilidades en el orden del README.
```

<div align="center">

**[Descargar ejemplo · ZIP](assets/sample/Sail.zip)**　·　[Ver el resultado · MP4](assets/sample/Sail-edit.mp4)　·　[Guía de uso](guides/es.md)

</div>

## Cómo cambiar un solo plano

1. **Busca el plano.** Revisa los cortes y movimientos que detectó [REA Video](https://github.com/JuneYaooo/rea-video). En el ejemplo del velero, selecciona del segundo 2 al 4.
2. **Marca el cambio.** Pinta el cielo y protege el barco. Pega la solicitud de las capas marcadas en una aplicación de IA de escritorio con acceso al proyecto. El editor no necesita clave de API.
3. **Revisa el resultado.** Pide a [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) un fotograma clave antes de generar el vídeo. Compara el original, el montaje y la propuesta en paralelo. Revisa las máscaras y aprueba solo el cielo. **Revisar máscaras → Aprobar área**

> La aprobación normal sustituye el fotograma completo en todo el tramo. Para cambios parciales, comprueba la zona protegida y los fotogramas de anclaje antes de aprobar el área.

<a id="compare"></a>

## Comparativa de editores de vídeo con IA

**Integración directa** · El editor abre el paquete `VIDEO.md` de REA Video y usa la instalación local de Capsule Cinema para comprobar `remake/jobs.json` sin generar vídeo. Compartir un agente de IA no basta para acreditar la integración.

| Producto | REA Video | Capsule Cinema | Conexión con IA | Uso principal | Dibujo sobre la imagen | Revisión y aplicación |
| --- | :---: | :---: | --- | --- | --- | --- |
| [**rea-video-gui**](../AGENTS.md) | [✓ `VIDEO.md`](../app/projects.py) | [✓ `jobs.json`](../app/planning.py) | Codex Desktop / Claude Code · Solicitud a un agente de escritorio | Análisis de planos, cambios de reparto y acciones | Objetivo, forma y máscaras de edición y protección | Revisar el fotograma clave y aprobar la zona sin las partes protegidas |
| [Agentcut](https://github.com/deifos/Agentcut/blob/main/README.md) | Sin confirmar | Sin confirmar | Claude Code / Codex | Análisis y reconstrucción con Style Spy | Lápiz en la vista previa | Comparar la referencia y el montaje en paralelo |
| [Scarlet](https://github.com/Forward-Future/scarlet/blob/main/README.md) | Sin confirmar | Sin confirmar | Claude Code / Codex / Gemini | Diálogo y extracción de estilo (alfa) | Dibujo y recuadros por fotograma o tramo | Comparar, conservar, revisar o rechazar |
| [CNEX Cut](https://www.cnexcut.com/assistant) | Sin confirmar | Sin confirmar | Claude Desktop / Claude Code (MCP) | Buscar diálogos, ordenar clips y subtitular | — | Ver los cambios en directo y deshacerlos |
| [Kadr](https://kadr.uk/en/) | Sin confirmar | Sin confirmar | Claude Code / Codex | Automatizar guiones y edición por canal | — | Editar el proyecto antes de renderizar |
| [MakeMyClip](https://github.com/MakeMyClip/editor/blob/main/README.md) | Sin confirmar | Sin confirmar | Claude / Codex (MCP) | Editar por transcripción, cortar silencios y subtitular | — | Ajustar o deshacer en el navegador |
| [ButterCut](https://buttercut.io/) | Sin confirmar | Sin confirmar | Claude | Catalogar material y crear un primer montaje | — | Terminar en Premiere, Final Cut o Resolve |

Cada producto enlaza a su documentación oficial. «Sin confirmar» o un guion indica que la fuente no confirma la función. Fecha de consulta 2027-01-02.

<a id="subscription"></a>

## ¿Por qué aprovechar tu suscripción?

Si un editor solo admite una clave de API de pago por uso, cada revisión puede sumar costes. **Con rea-video-gui pegas la solicitud en tu aplicación de IA de escritorio y comparas el resultado en la misma línea de tiempo.** Las tareas cubiertas por tu cuota no generan cargos adicionales de API.

La edición y la comparación locales no requieren cuenta. Se mantienen los límites de tu plan y generar vídeo puede tener un coste adicional.

### Valor estimado en API por dólar de suscripción · Ejemplos de planes 10–77×

Con la cuota agotada, la gráfica estima 10 dólares de uso de API por dólar de suscripción para OpenCode Go y 77 para Claude Max 5x. ChatGPT Plus alcanza 15× y Google AI Pro, 21×.

<p align="center">
  <img src="assets/ai-subscription-api-comparison.jpg" width="400" alt="Valor estimado en API por dólar de suscripción">
</p>

[Adam Holter](https://x.com/AdamHoltererer/status/2124931049327083971) · Priors (Nov 23) · [Flavio Copes](https://flaviocopes.com/best-value-ai-subscription/)

El mínimo es 5× en OpenCode Go Plus. Algunos cálculos usan precios de otros modelos. El coste real de edición depende del uso y del modelo.

<a id="walkthrough"></a>

## Prueba esta instrucción

**[Descargar ejemplo · ZIP](assets/sample/Sail.zip)** → `Daylight` → **Open water** · 2–4 s

Pulsa **◎ Señalar** bajo el vídeo y rodea el sol. El círculo señala el objetivo y no hace falta rellenarlo.

**Qué sustituir** · Sol　→　**Sustituir por** · Luna creciente

> Cambia el sol por una luna creciente y añade estrellas. Mantén el rumbo del barco.

[![Señalar · Sol → Luna creciente · 2–4 s](assets/sketch-es.png)](assets/sketch-es.png)

Marca solo la capa que quieres enviar y pulsa **Pedir al agente**. Revisa la instrucción y el tramo de 2 a 4 s. Pulsa **Preparar cambios**. Los cambios pendientes se guardan como versión.

[![Revisar solicitud · Sol → Luna creciente · 2–4 s](assets/review-es.png)](assets/review-es.png)

**Pedir al agente** → **Preparar cambios** → **Copiar**

Selecciona el tramo, escribe la instrucción y revisa las capas marcadas. Pega el texto y la ruta de `request.json` en un asistente de escritorio con acceso a la carpeta del proyecto y envíalos. Copiar no envía nada.

## Instalación y arranque

### Tres habilidades necesarias para recrear vídeos con IA y Google Flow

- **[REA Video](https://github.com/JuneYaooo/rea-video)** · Analiza los planos y el movimiento y crea `VIDEO.md`.
- **[Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)** · Convierte el análisis y las instrucciones en una receta de producción y prepara fotogramas clave y clips.
- **[Google Flow Skill](https://github.com/foldablezombie/google-flow-skill)** · Consulta en el navegador el coste estimado en créditos y genera y descarga los clips aprobados en Google Flow sin una clave de API de Google adicional.

Instala las tres habilidades en el orden indicado para analizar el vídeo y generar nuevos clips con Google Flow. Puedes abrir MP4, comparar y montar clips existentes en local sin ellas.

### Instalación mediante un agente de IA

```text
Instala https://github.com/foldablezombie/rea-video-gui en mi equipo.
Instala la última versión para mi sistema, FFmpeg y FFprobe, y las tres habilidades siguientes en este orden con sus dependencias. Comprueba la instalación sin ejecutar tareas de generación de pago.
https://github.com/JuneYaooo/rea-video
https://github.com/JuneYaooo/capsule-cinema
https://github.com/foldablezombie/google-flow-skill
```

Cierra el agente por completo, vuelve a abrirlo y comprueba que reconoce las tres habilidades.

### Instalación manual

Descarga el archivo de tu sistema en [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases). Extráelo por completo y deja el ejecutable junto a las carpetas incluidas. Instala [FFmpeg](https://ffmpeg.org/download.html) con FFprobe y añade ambos comandos al PATH.

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui`

## Inicio rápido · Convierte el segundo plano en una escena nocturna

1. Descomprime el ZIP de ejemplo y arrastra la carpeta **Daylight** a la ventana de la aplicación. Si aparece una lista, elige `Sail.mp4` y pulsa `Abrir`.
2. Selecciona **02 Open water** a la izquierda. En `Escena`, rellena `Objetos` y `Acción` como en el ejemplo.
   - **P1** · Luna creciente y estrellas
   - **M1** · Mantén el rumbo del velero. Haz que sea de noche solo en el segundo plano.

   [![Escena · Open water · 2–4 s · Objetos / Acción](assets/scene-es.png)](assets/scene-es.png)

3. En `Cambiar vídeo/audio` → `Sustituir vídeo`, elige `Night.mp4` del ZIP. Usa `Comparar` para comprobar que el velero ocupa la misma posición en ambas vistas.
4. Pulsa `Guardar versión` para guardar las indicaciones. Para crear el MP4, usa `Cambiar vídeo/audio` → `Renderizar y verificar`.

Pulsa **Multipista** abajo y elige **Comparar** sobre el vídeo. A la izquierda aparece el original y a la derecha el clip de sustitución.

![A la izquierda, el original. A la derecha, la edición. Solo se hace de noche entre los segundos 2 y 4 de un total de seis.](assets/sail.gif)

*A la izquierda, el original. A la derecha, la edición. Solo se hace de noche entre los segundos 2 y 4 de un total de seis. El ZIP incluye Night.mp4 para que puedas probarlo sin generar vídeo con IA.*

**Verificación del ejemplo**　960 × 540 · 24 fps · [Informe de verificación](assets/sample/check.json)

Se sustituyeron los fotogramas 48 a 95 de un total de 144. El vídeo y el audio duran seis segundos y superaron la prueba de decodificación. El ejemplo es silencioso.

## ¿Qué puedes cambiar?

| Objetivo | Cómo hacerlo |
| --- | --- |
| Cambiar al protagonista en toda la obra | Indica los dos nombres y añade una imagen de referencia en `Reparto`. |
| Dirigir una acción puntual | Describe los objetos en P1 y la acción en M1. Revisa los fotogramas clave en K1. |
| Cambiar solo el sonido | Adjunta el audio en `Cambiar vídeo/audio` y ajusta el volumen del tramo en A1. |

## Encargar el trabajo a un agente de IA

Basta con un MP4. Si ya tienes un análisis de [REA Video](https://github.com/JuneYaooo/rea-video), abre el paquete con `VIDEO.md` y el original. Si necesitas clips nuevos, puedes producirlos aparte con [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema).

| 01 · Análisis | 02 · Indicaciones | 03 · Producción | 04 · Montaje y revisión |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

Tras guardar, elige `Historial` → `Copiar petición al agente`. Envía la ruta copiada con una petición como esta.

> Lee HANDOFF.md y el edit.json de la misma versión. Resume los cambios del segundo plano. Conserva el original y enséñame primero ambos empalmes y los fotogramas clave pendientes. Espera mi autorización antes de subir archivos o iniciar una generación de pago.

Al iniciar la aplicación o abrir una carpeta aparece el selector del sistema. En Mac puedes elegir vídeos y carpetas en la misma ventana. Cancela al inicio o pulsa **▾** para elegir un vídeo, abrir proyectos recientes, arrastrar carpetas o cambiar la ubicación de guardado.

El agente elige las habilidades y el método por defecto. Puedes asignarlas por etapa en Preferencias. Para una edición parcial o una producción, se copian una instrucción breve y la ruta de `request.json`, que contiene el alcance, las referencias y las aprobaciones necesarias.

Ejecuta la solicitud en el cliente de escritorio. `$rea-video` analiza y revisa el original. `$capsule-cinema` reutiliza los resultados. Cuando llegue `complete.json`, revisa los informes y los archivos que faltan en Análisis y guarda el ZIP.

### Enviar solo los cambios del boceto

**Historial → Cambios → versión → Boceto → Solicitud personalizada**

Edita **Solicitud personalizada**, revisa **Vista previa de la copia** y pulsa **Copiar solicitud**. Se copian la solicitud estándar, tu texto y la ruta. El texto se guarda localmente por proyecto y etapa.

```text
{project} · {stage} · {units}
Modifica solo los intervalos de los bocetos revisados. Conserva el estilo y los personajes. Muéstrame los fotogramas clave revisados y espera mi aprobación antes de subir material a Google Flow o generar vídeo.
```

### Dar instrucciones por escrito sin dibujar

Indica una ruta del proyecto accesible para el agente, el intervalo, la acción, qué conservar y qué mostrar primero.

```text
En Remake257, sustituye las galletas por espuma de champú del segundo 20 al 29. El cachorro hace espuma y Maru masajea el cuero cabelludo del gato. Conserva el estilo, los personajes, el encuadre y los demás planos. Enséñame los fotogramas clave y espera mi aprobación antes de subir archivos o generar vídeo.
```

**Archivos de ejemplo**　[HANDOFF.md](assets/sample/es/HANDOFF.md) · [edit.json](assets/sample/es/edit.json) · [remake/intent.yaml](assets/sample/es/remake/intent.yaml)

Las rutas se han simplificado. Para producir el vídeo usa tus propios archivos guardados.

## Herramientas y atajos de edición

### Acciones rápidas `⌘K / Ctrl+K`

Abre **☰** para acceder a los ajustes, el reparto, la producción avanzada y el historial. Selecciona una capa a la izquierda, marca el vídeo con las herramientas de abajo y escribe las instrucciones a la derecha. Usa **•••** para aplicar o cancelar.

**Guardar versión** `⌘S / Ctrl+S` · ☑ **Pedir al agente** → `request.json` · **Solicitudes y resultados**

**Todo el tramo** · La selección en grupo añade capas del vídeo actual. Selecciona las de otros vídeos por separado y confírmalas antes de copiar. Vuelve a abrir la solicitud para comparar el resultado recibido.

**⚙ Preferencias** · macOS `⌘,` · Windows / Linux `Ctrl+,` · General · Idioma de la interfaz · Atajos de teclado · Boceto · Línea de tiempo · Instrucciones del agente

El proyecto se abre en un solo lienzo. Arrastra sobre la tira de fotogramas para elegir un intervalo. **D** selecciona el lápiz y **Esc** desactiva la herramienta sin borrar trazos. Pulsa una tarjeta para retomar la capa. Tras aplicar o copiar los cambios seleccionados puedes seguir dibujando. Cancelar descarta solo los cambios desde la última aplicación.

Selecciona una unidad de la pista G para ver el análisis REA. Elige modelo y receta en Producción y revisa los cambios con Dry Run. Puedes asignar por separado el primer y el último fotograma.

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[Control local](../AGENTS.md)** · Activar control → Copiar ID de sesión<br>
Un agente de este equipo puede leer los fotogramas y el estado del proyecto, editar bocetos y guardar cambios. La interacción manual pausa la automatización. La sesión termina al cambiar de proyecto o tras 15 minutos sin solicitudes.

En **Solicitudes y resultados**, agrupa capas de varios fotogramas o escribe una instrucción. Importa los elementos elegidos, compara y aprueba o rechaza el resultado. Restaura el estado anterior en el historial. [rea.plan/1 · JSON](assets/sample/review-plan.json)

## Preguntas frecuentes

### ¿Por qué el texto no cambia el MP4?

El texto y los fotogramas clave son instrucciones. La aplicación no genera vídeos ni sube archivos. Adjunta un clip para cambiar la imagen.

### ¿Se copia la carpeta al arrastrarla?

La aplicación de escritorio 0.4.10 abre el original. El navegador copia los archivos en `imports/`. Para abrir el original, usa `Examinar…`.

### ¿Cómo retomo una edición?

Abre el mismo original con el mismo destino. Para una copia de 0.1, abre su carpeta en `imports/`. Conserva los adjuntos, ya que el JSON solo guarda referencias.

### ¿Por qué veo un solo plano?

Sin datos de corte, el vídeo entero es un plano. Marca un tramo o coloca `timeline.json` junto al vídeo como en el ejemplo.

### ¿Cómo diagnostico un problema?

Ejecuta el lanzador con `--self-test`. Al informar de un fallo, indica el sistema, la versión, los pasos y el mensaje de error. Elimina las rutas privadas y la URL local.

---

**[Atajos, almacenamiento y compilación](guides/es.md)** · [Componentes de terceros](../THIRD_PARTY.md)

`Guardar versión`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang es` · `--project` · `--self-test` · `--no-browser`
