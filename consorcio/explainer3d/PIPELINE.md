# explainer3d-reel: el pipeline paso a paso

Todos los valores salen del código de `skill_original/scripts/` (no de la descripción de la skill). Cuando el texto de
SKILL.md y el código no coinciden, lo aclaro y vale el código.

Original: VidLab (imágenes y clips) + ElevenLabs (voz) + Python/ffmpeg (edición). Al final hay una tabla de
equivalencias con el pipeline Monid + Fish Audio + Remotion.

`S` = carpeta de la skill. Cada video vive en `runs/<nombre>/`, con un `plan.json` copiado de `S/plan.example.json`.

---

## Resumen

| # | paso | entra | sale | script | modelo | costo | tiempo |
|---|---|---|---|---|---|---|---|
| 1 | guion | tema / idea | `script.txt` | (Claude, con `prompts/story.md`) | — | $0 | — |
| 2 | voz | `script.txt` | `vo/voice.mp3`, `vo/words.json` | `voice.py` | ElevenLabs `eleven_multilingual_v2` | ~1.050 caracteres/min de tu plan | 1 llamada |
| 3 | plan de escenas | guion + `words.json` | `plan.json` lleno | (Claude) | — | $0 | — |
| 3b | cotización | `plan.json` + `words.json` | texto en consola | `shots.py quote` | ninguno | $0 | instantáneo |
| 4 | hoja de personajes | `plan.json` | `refs/cast.png`, `refs/cast.txt` | `shots.py cast` | `gpt-image-2` 2k 9:16 | $0,03 | ~1 min |
| 4b | recortes de referencia | `refs/cast.png` + cajas en píxeles | `refs/<clave>.png` | `shots.py crop` | ninguno (recorte con Pillow) | $0 | instantáneo |
| 5 | imágenes de escena | `plan.json`, refs | `shots/sNN.png`, `prompts/sNN.txt` | `shots.py images` | `gpt-image-2` 2k 9:16 | $0,03 c/u | ~2,5 min para 19 con `--parallel 10` |
| 6 | clips | `shots/sNN.png` + `words.json` | `clips/sNN.mp4`, `prompts/sNN_motion.txt` | `shots.py clips` | `seedance-1.0-pro-fast` 720p, primer cuadro | $0,03/seg (mín. 2 s) | ~2 min para 19 con `--parallel 9` |
| 7 | sonido | `voice.mp3` + tiempos de los cortes | `mix.wav` | `sound.py` (lo llama `build.py`) | ninguno, sintetizado | $0 | segundos |
| 8 | edición | clips + `words.json` + `mix.wav` | `video.mp4`, `cover.jpg`, `captions.json` | `build.py` | ninguno | $0 | ~50 s (preview ~25 s) |
| 9 | recibo | `ledger.jsonl` | `cost.json` | `shots.py receipt` | — | $0 | — |
| 10 | control | imágenes / clips / video | hojas de contacto JPG | `sheet.py` | — | $0 | segundos |

Ejemplo real: 59,8 s, 19 escenas, US$2,61 (imágenes $0,87 con 29 imágenes + 1 hoja; clips $1,74 con 58 s).
Cada llamada paga escribe una línea en `runs/x/ledger.jsonl`. Una generación que falla (incluido "content_policy") no se cobra.

---

## Paso 1. Guion (Claude, $0)

- Entra: un tema "If you [hacés algo raro], you [conseguís algo sorprendente]" (24 ideas en `prompts/ideas.md`).
- Sale: `runs/x/script.txt`, una o dos oraciones por línea.
- Reglas completas: `skill_original/prompts/story.md`. Resumen:
  - Estructura: gancho → "Do it" (1-2 líneas, segunda persona) → el vecino se ríe con una frase citada → "But..."
    (problema visible) → "You see," (razón + comparación cotidiana) → "So, you..." (arreglo) → segundo "But" y arreglo →
    "That's why..." (dato real, verificado) → remate que le contesta al vecino o al gancho. Nada después del remate.
  - 180-220 palabras para 55-65 s (el narrador lee ~3,4 palabras/seg). Presente, segunda persona, palabras de 3er grado,
    números en letras ("nine high"), cada oración tiene que poder dibujarse.
  - Marcadores de tiempo: "By dinner", "Then one morning", "A week later".

## Paso 2. Voz — `scripts/voice.py`

```
python3 S/scripts/voice.py --script runs/x/script.txt --out runs/x/vo [--voice ID] [--speed 1.0] [--stability 0.55]
```
- Entra: `script.txt`. Las líneas se unen con un espacio en un solo texto.
- Llamada: `POST https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128`
  - header `xi-api-key` = variable `ELEVENLABS_API_KEY` (o un archivo en `ELEVENLABS_KEY_FILE`)
  - `model_id`: `eleven_multilingual_v2`
  - voz por defecto: `cjVigY5qzO86Huf0OWal` (Eric: calmo, americano, ~155 Hz)
  - `voice_settings`: `stability 0.55`, `similarity_boost 0.75`, `style 0.15`, `use_speaker_boost true`, `speed 1.0`
- Sale: `vo/voice.mp3` (desde `audio_base64`) y `vo/words.json` = `[{"w","start","end"}...]`.
  - Las palabras salen de `normalized_alignment` (o `alignment`) por caracteres: una palabra = caracteres entre
    espacios; `start` = inicio del primer carácter, `end` = fin del último. La puntuación queda pegada a la palabra
    ("backyard,"), y eso después sirve para cortar los subtítulos.
- Costo: caracteres de tu plan de ElevenLabs (en el ejemplo, 2.050 por dos tomas: Eric y Chris).
- Tempo: el plan tiene `"voice": {"dir": "vo", "tempo": 1.08}`. No se vuelve a generar la voz: la edición la acelera
  con `atempo=1.08` y divide todos los tiempos de palabra por 1,08.
- **Requisito clave:** la cantidad de palabras de `words.json` tiene que ser igual a la suma de palabras de todos los
  `say` del plan (separando por espacios). Si no, todo el timing se corre (`shots.py` avisa).

## Paso 3. Plan de escenas — `plan.json` (Claude, $0)

Campos (ver `skill_original/plan.example.json`, lleno con el ejemplo):
- `style`: las palabras de estilo, iguales en cada prompt de imagen (al final del prompt).
- `cutaway`: el texto del corte, que se agrega a cada escena cuyo `image` contiene "cutaway", "cross-section" o "cross section".
- `cast`: `{CLAVE: descripción}` para cada personaje, objeto y lugar (`HERO`, `NEIGHBOR`, `CONTAINER`, `SETTING`).
- `people`: claves que son personas. `props`: objetos que NO deben aparecer si la escena no los lista.
  `absent`: `{CLAVE: frase}` que se agrega cuando el objeto no está en la escena.
- `motion_suffix`: se agrega al final de cada prompt de animación.
- `refs`: `{CLAVE: "refs/clave.png"}` (lo escribe `crop`).
- `shots[]`: `id`, `say` (palabras exactas del guion), `image`, `motion`, `cast` (lista de claves en orden),
  opcionales `world: false` (analogías y lugares lejanos: sin refs ni reglas de elenco), `move` (fuerza el
  movimiento de cámara), `seconds` (fuerza la duración del clip), `still: true` (ver ERRORES.md: la edición no lo soporta).
- Opcionales del plan: `tail` (0.8), `punch_after` (3.8), `caption_y` (1330), `bed_db`, `cta`, `cover_text`.
- `cast_sheet`: texto extra para la hoja de personajes. **Lo pide el código, pero no está en el plan de ejemplo** (ver ERRORES.md).

Reglas para las escenas: una cada 1,5-5 s de narración (15-20 por minuto), ~60 % en corte, la analogía se muestra
literal (diez autos apilados en el pasto), una escena lejana para el "That's why", la cámara a la misma altura en
escenas seguidas, y luz de día clara salvo que la historia pase a noche o tormenta.

### 3b. Cotización — `shots.py quote` (gratis)
Calcula: (escenas + 1) × $0,03 de imágenes + $/seg × segundos de clip, para cada modelo de video que conoce, y suma
re-generaciones (3 imágenes + 2 clips de 4 s). Necesita `words.json`, así que la voz va antes que la cotización.
Precios por segundo en el código: seedance-1.0-pro-fast 480p 0,015 / 720p 0,03 / 1080p 0,06; gemini-omni-1.2-flash 720p 0,044;
wan-4-preview 720p 0,05; seedance-2.0-mini 720p 0,05; wan-3.0 480p 0,04 / 720p 0,07; kling-4.0-flash 720p 0,10.

---

## Paso 4. Hoja de personajes — `shots.py cast`

Plantilla textual (`cmd_cast`):
```
Character and prop reference sheet for a 3D animated explainer, on a plain light grey studio background, everything full body, front three-quarter view, evenly spaced and not overlapping. {plan.cast_sheet}

{CLAVE1}: {desc1} {CLAVE2}: {desc2} ...

{plan.style}
```
- Llamada: `gpt-image-2`, `aspect_ratio 9:16`, `resolution 2k`, sin imágenes de referencia, sin semilla, sin
  parámetro de calidad, n = 1. Precio $0,03. Se guarda el prompt en `refs/cast.txt`.
- Lo que pasa en la práctica: gpt-image-2 casi nunca hace una hoja limpia; dibuja a todos juntos en el lugar. Sirve
  igual para el estilo, pero **nunca se usa la hoja entera como referencia** (ver ERRORES.md).

## Paso 4b. Recorte de referencia por personaje — `shots.py crop`

**No hay plantilla de prompt: no se genera nada.** Se recorta un rectángulo de `refs/cast.png` por cada clave, con
Pillow, gratis:
```
python3 S/scripts/shots.py crop runs/x/plan.json --box HERO=30,610,320,1610 --box NEIGHBOR=320,690,660,1510 \
  --box CONTAINER=640,730,1120,1210 --box SETTING=0,180,1152,600
```
- Las cajas son `x0,y0,x1,y1` en píxeles de la hoja (en el ejemplo la hoja mide 1152 px de ancho, la salida 2k 9:16 de VidLab).
- Claude mira la hoja y elige las cajas a mano. Cada caja tiene que quedar limpia: sin un pedazo de otro personaje.
- Escribe `refs/<clave>.png` y agrega `refs` al plan.

## Paso 5. Imágenes de escena — `shots.py images`

```
python3 S/scripts/shots.py images runs/x/plan.json --parallel 10 [--only s04,s07]
```
### Cómo se arma cada prompt (función `prompt()`), en este orden, separado por líneas en blanco:

1. **Solo si se adjuntan referencias** (escena con `world` ≠ false y al menos una clave de `cast` con ref):
   ```
   The attached reference images show, in order: {CLAVE1}, {CLAVE2}, .... Copy only how they look (face, hair, clothes, colors, materials). Do NOT copy their pose, their place or the framing. Make a NEW shot with its own camera angle and composition:
   ```
2. `{shot.image}`: la descripción de la escena.
3. **Si `image` contiene "cutaway" / "cross-section" / "cross section":** `{plan.cutaway}`. En el ejemplo:
   ```
   The ground is shown as a cutaway cross-section, its front face cut flat like a slice of cake, showing clean layers: green grass and dark brown topsoil on top, a thick band of orange clay, then grey gravel and rocks below.
   ```
4. **Si la escena tiene `cast`:** `In this shot: {CLAVE}: {desc} {CLAVE}: {desc} ...` (solo las de esa escena).
5. **Solo si `world` ≠ false:**
   - sin personas: `No people appear in this shot.`
   - con personas: `Only {A} appears in this shot, each exactly once. No other people.` / `Only {A} and {B} appear in this shot, each exactly once. No other people.`
   - por cada `prop` que no está en la escena: `plan.absent[clave]`, o si no hay, `The {clave} is not in this shot.`
     En el ejemplo: `There is NO shipping container standing on the lawn or anywhere above ground in this shot.`
6. `{plan.style}`. En el ejemplo:
   ```
   3D animated explainer render, clean stylized realism like a high-end Unreal Engine 5 educational cartoon: soft bright daylight, smooth simple characters with slightly cartoon proportions, crisp clean textures, gentle depth of field, saturated but natural colors. Vertical 9:16 frame. Absolutely no text, no letters, no numbers, no signs with writing, no logos, no watermark, no captions.
   ```

### Reglas de estilo y de corte (de SKILL.md y story.md)
- Estilo: render 3D de explicativo, "Unreal Engine 5 educational cartoon", personajes simples apenas caricaturescos,
  texturas limpias, poca profundidad de campo, colores saturados pero naturales.
- Iluminación: luz de día suave y clara, salvo que la historia pase a noche o tormenta (s06 "Grey stormy day",
  s17-s19 "Night ... storm", s12 "Early morning soft light"). Cuando hay una luz especial, se escribe en `image`.
- Encuadre: vertical 9:16, pedido en el prompt (`style`) y en el parámetro `aspect_ratio`.
- Cortes: ~60 % de las escenas. Tierra cortada "como una torta" (pasto, tierra marrón, arcilla naranja, grava gris),
  pared o casa abierta, caño o cuerpo en sección. La frase de corte va en `plan.cutaway` y se agrega sola. Para una casa
  o un caño se escribe otro `cutaway` en el plan.
- Prohibido: texto, letras, números, carteles con escritura, logos, marca de agua, subtítulos (todo en `style`).
  Todo texto en pantalla lo dibuja la edición.
- Siempre decir dónde está cada uno ("He is alone on the deck", "Nobody is outside").
- Nunca redactar como edición ("change the box to..."): siempre "Make a NEW shot with its own camera angle".

### Cómo se mantiene igual a los personajes
- Se adjuntan **solo las referencias recortadas de las claves de esa escena**, en el orden de `shot.cast`.
  El prompt nombra ese mismo orden ("The attached reference images show, in order: HERO, CONTAINER, SETTING").
- Las escenas con `world: false` no llevan referencias ni reglas de elenco.
- La descripción textual de cada clave (`In this shot: ...`) se repite en cada prompt.
- La regla "Only X appears ..., each exactly once" evita duplicados y gente de más.
- Las referencias se suben a VidLab (`POST /uploads`) y van en el array `input.images`.

### Parámetros de la llamada (`vl.py image`)
`model: gpt-image-2`, `input: {prompt, aspect_ratio: "9:16", resolution: "2k", images: [urls...]}`. Sin semilla, sin
calidad, n = 1. Primero `POST /generations/quote`, después `POST /generations` con `max_cost_usd = precio × 1,25 + 0,01`
y un `Idempotency-Key`. Espera con `GET /generations/{id}?wait=60`. Reintenta 3 veces ante errores 5xx (5 s) o timeouts (3 s).
$0,03 por imagen. Tiempo: ~2,5 min para 19 en paralelo (en el ledger, el primer lote va de 12:07 a 12:09).

### Control
`sheet.py runs/x/shots/s*.png --height 420 --cols 10 --out runs/x/stills_sheet.jpg`. Se rehace una imagen
(`--only`) si hay alguien que no tenía que estar, una persona duplicada, algo enterrado que aparece arriba, letras en
cualquier lado, o si la imagen no muestra su línea. En el ejemplo se rehicieron 9 imágenes y 1 se reintentó por content_policy.

## Paso 6. Clips — `shots.py clips`

```
python3 S/scripts/shots.py clips runs/x/plan.json --only s03,s12     # primero 2 de prueba (~$0,15)
python3 S/scripts/shots.py clips runs/x/plan.json --parallel 9
```
### Plantilla del prompt de animación
```
{shot.motion} {plan.motion_suffix}
```
En el ejemplo `motion_suffix` =
```
Smooth 3D animation, same render style, the camera moves slowly and steadily, no cuts, no text.
```
### Qué se pide en `motion`
- Una o dos acciones físicas concretas de lo que ya está en la imagen (la excavadora saca tierra, el contenedor baja y
  toca fondo con polvo, el vecino se ríe y le tiembla la panza, el agua sube por la grava).
- Un movimiento de cámara lento, si hace falta ("Slow camera push in", "camera slowly tilts down", "Gentle camera drift").
- Detalles ambientales que dan vida (la lámpara titila, la lluvia hace ondas, vuelan hojas).
### Qué se evita
- Cortes, texto, cambios de estilo (en `motion_suffix`).
- Pedirle al clip que llegue a una imagen exacta: seedance-1.0-pro-fast usa solo el primer cuadro. Para eso, wan-3.0
  con `--end` (cuadro inicial y final), a 1,7-2,3 veces el precio.
- Movimientos rápidos de cámara: el barrido rápido lo pone la edición.
### Parámetros (`vl.py clip`)
`model: seedance-1.0-pro-fast`, `input: {prompt, duration: N, aspect_ratio: "9:16", resolution: "720p", images: [primer cuadro]}`.
Sin semilla (se puede pasar `--seed`), sin parámetro de fuerza de movimiento, sin audio, sin fps (el modelo decide; la
edición lo pasa a 30 fps). Para modelos `wan*` y `gemini-omni*` se agrega `image_mode: first_frame` (y `generate_audio: false` en wan).
- Duración: `round(span)` limitado entre 2 y 12 s, donde span = desde la primera palabra de la escena hasta la primera
  palabra de la siguiente (ver paso 8). Se puede forzar con `shot.seconds`.
- Costo: $0,03/seg a 720p. En el ejemplo, 58 s de clip = $1,74.
- Tiempo: ~2 min para 19 en paralelo (en el ledger, de 12:13 a 12:15).
### Cuando un clip sale mal
- No hay reintento automático por calidad. Solo se reintenta sola la llamada ante errores 5xx o de red (4 intentos).
- Claude mira la hoja (`sheet.py runs/x/clips/s*.mp4 --fps 1 --height 300 --cols 16`) y rehace con `--only sNN` si se
  derrite una cara, aparece texto o no se mueve lo que tenía que moverse. Antes se puede reescribir `motion` en el plan.
- Si lo que falla es la imagen de origen, se rehace primero la imagen (paso 5).
- Imagen fija con zoom: el plan tiene `still: true` y `shots.py clips` saltea esa escena, pero `build.py` no lo
  implementa (falla con "missing clips/sNN.mp4"). Ver ERRORES.md.
- En el ejemplo no se rehízo ningún clip (19 llamadas, una por escena).

---

## Paso 7. Sonido — `scripts/sound.py` (lo llama `build.py`)

- Voz: ffmpeg con `atempo={tempo}` → mono 44,1 kHz, normalizada a **pico −1,5 dBFS**.
- Música: sintetizada, sin licencias. Fa mayor, I-vi-IV-V, 96 bpm. Pad de acordes graves + bajo una octava abajo +
  plucks tipo marimba en corcheas (patrón que alterna cada compás, 12 % de notas al azar se omiten) + shaker suave a
  contratiempo. Semilla 3. **Pico normalizado a −24 dBFS** (`--bed-db`, o `bed_db` en el plan), o sea **~22,5 dB debajo
  del pico de la voz** (SKILL.md dice "22 dB under"). Fundido de entrada 0,4 s, de salida 1,2 s.
- Whooshes: uno por corte, ruido filtrado (banda centrada en ~1.800 Hz), 0,32 s, forma sin² que crece hacia el final,
  **pico −20 dBFS**, empieza **0,2 s antes** del corte (el corte cae en el medio del whoosh).
- No hay normalización de loudness (LUFS), solo de picos. Salida: `mix.wav` mono 16 bits, después AAC 192k en el MP4.

## Paso 8. Edición — `scripts/build.py`

```
python3 S/scripts/build.py runs/x/plan.json --preview   # 540x960, ultrafast
python3 S/scripts/build.py runs/x/plan.json             # 1080x1920
```
### Reparto del tiempo entre escenas (`shots.timings`)
1. Tiempos de palabra ÷ `tempo` (1,08).
2. Se recorre `shots` en orden; cada escena consume tantas palabras como tiene su `say`.
3. La escena k va desde el **inicio de su primera palabra** hasta el **inicio de la primera palabra de la escena k+1**
   (sin huecos). La primera escena arranca en 0. La última termina al final de su última palabra + `tail` (0,8 s).
4. Cuadros de la escena = `round(t1×30) − round(t0×30)`. Duración total = fin de la última escena.
5. Cada clip se **estira o comprime** a su span exacto: `setpts=PTS*(span/duración_del_clip)`, `fps=30`,
  escalado lanczos a 1080x1920 (el clip de 720p 9:16 es 720x1280). Si el clip se queda corto, repite el último cuadro.

### Movimientos lentos de cámara (función `camera`, en código sobre el clip)
Ciclo de 8 por número de escena (`k % 8`), o `shot.move`:
`push, drift-left, push, drift-up, pull, drift-right, push, drift-down`

| movimiento | escala | centro |
|---|---|---|
| push | 1,00 → 1,07 | fijo |
| pull | 1,07 → 1,00 | fijo |
| drift-left / right | 1,06 fija | x 0,53 → 0,47 / 0,47 → 0,53 (6 % del ancho) |
| drift-up / down | 1,06 fija | y 0,53 → 0,47 / 0,47 → 0,53 (6 % del alto) |

Curva **lineal** a lo largo de toda la escena (la velocidad depende del largo: 7 % en 2 s es más rápido que en 5 s).
Recorte + resize bilineal.

**Punch-in:** en escenas de más de 3,8 s (`punch_after`), desde la mitad la escala se multiplica por **1,14** de golpe
y el movimiento vuelve a empezar en la segunda mitad.

### Barrido con desenfoque (el sello del formato)
- **3 cuadros de salida** al final de cada escena (menos la última) + **3 cuadros de entrada** al principio de cada
  escena (menos la primera) = 6 cuadros (0,2 s a 30 fps) por corte.
- Valores (desplazamiento como fracción del ancho o alto, desenfoque en px a 1080 de ancho):
  - salida: (3 %, 18 px) → (12 %, 70 px) → (30 %, 150 px)
  - entrada: (30 %, 150 px) → (12 %, 70 px) → (3 %, 18 px)
  - curva: acelera al salir y frena al entrar (esos tres escalones, sin interpolar).
- Desenfoque: promedio móvil (box blur) solo en el eje del movimiento. El borde que queda vacío se rellena repitiendo
  el pixel del borde.
- Eje: cada tercera escena (`k % 3 == 2`) es **vertical**, el resto **horizontal**. Sentido: alterna por escena
  (`k % 2`), y la salida de una escena y la entrada de la siguiente van en el mismo sentido.
- El barrido se aplica sobre el cuadro ya movido por la cámara. Los subtítulos van encima y no se desenfocan.

### Subtítulos
- Corte en grupos (función `chunk`):
  1. Se corta en frases en cada palabra que termina en `, . ? ! : ;` (ignorando comillas).
  2. Cada frase se parte en k = ⌈largo / **26 caracteres**⌉ partes (no es un tope duro: en el ejemplo, "If you bury a
     shipping container" tiene 32), buscando la combinación con menor puntaje = largo de la parte más larga + 18 por cada parte que termina en palabra débil
     (`a an the to of in on at and your his her my our their as is are from with for that so but like than into onto by`)
     + 25 por cada parte de una sola palabra + 10 por cortar un sintagma nominal ("like a beach | ball").
  3. Un "So," (o cualquier palabra sola con coma) se une al grupo siguiente.
  4. Una palabra sola se une al grupo anterior si entra en 32 caracteres y el anterior no termina en `. ? !`.
  - Así salen grupos de 2 a 5 palabras. El límite real es de caracteres, no de palabras.
- Tiempo: un grupo aparece 0,05 s antes del inicio de su primera palabra y dura hasta que empieza el siguiente (el
  último dura hasta su última palabra + 0,5 s). Sin animación de entrada ni de salida.
- Fuente: **Arimo Regular** (clon de Arial/Helvetica, `assets/fonts/Arimo-Regular.ttf`), **80 px**, blanco puro,
  interlineado 1,13 (90 px).
- Líneas: máximo 2. Se parte en 2 si el ancho supera 508 px (0,62 × 820) y hay al menos 3 palabras, eligiendo el
  corte más parejo. Ancho máximo 820 px.
- Contorno: un borde fino (filtro max de 3 px) en gris casi negro (10,10,10) con alfa 150, más una sombra: desenfoque
  gaussiano de 7 px, intensidad ×1,6, negro con alfa 190. No hay un contorno grueso: es una sombra suave.
- Posición: centrado horizontal, centro vertical en **y = 1330** (69 % de 1920), `caption_y` en el plan. El texto se
  escribe tal cual el guion (mayúsculas y minúsculas normales, con puntuación).

### CTA opcional
`"cta": {"text": "Bunkr: link in bio", "seconds": 3.5, "y": 260}`: píldora blanca con texto Arimo de 54 px gris oscuro
(20,20,20), alto 104 px, 45 px de margen a cada lado, bordes redondos, sombra con desenfoque de 10 px y alfa 140, en
y = 260, durante los últimos 3,5 s.

### Portada y codificación
- `cover.jpg`: la imagen s01 recortada a 1080x1920, con el `cover_text` (o el `say` de s01) en el estilo de los
  subtítulos a 92 px en y = 1330. JPG calidad 92.
- Video: libx264 `medium`, CRF 21, yuv420p, 30 fps, AAC 192k, `+faststart`. Preview: 540x960 `ultrafast`.

## Paso 9-10. Recibo y control
- `shots.py receipt` → `cost.json` (suma del ledger: imágenes, clips, llamadas, caracteres de voz).
- `sheet.py` hace hojas de contacto. Se mira la hoja del video: los subtítulos tienen que caer sobre la imagen, nunca
  sobre una cara.
- `side_by_side.py`: comparativo lado a lado con un original, 1080x1070, con encabezado negro (opcional).

---

## Equivalencias para Monid + Fish Audio + Remotion

| original | en tu pipeline | qué cuidar |
|---|---|---|
| VidLab `gpt-image-2`, 9:16, 2k, `images: [refs]` | Monid `openai /v1/image/gpt-image-2` | mismo orden de referencias que el prompt; verificar cómo pide Monid el tamaño vertical |
| VidLab `seedance-1.0-pro-fast` 720p, primer cuadro | Monid `bytedance /v1/video/seedance-2.0-fast` o `-mini` | duración = `round(span)` entre 2 y 12 s; si el modelo tiene duraciones fijas, redondear hacia arriba y dejar que la edición recorte |
| ElevenLabs `with-timestamps` → `words.json` | Fish Audio `/text-to-speech/timestamps` | convertir al mismo formato `[{"w","start","end"}]`, con la puntuación pegada a la palabra (el corte de subtítulos depende de eso) y la misma cantidad de palabras que los `say` |
| `tempo 1.08` con atempo | `playbackRate` del audio en Remotion | dividir los tiempos de palabra por el mismo factor |
| `build.py` (cámara, barridos, subtítulos) | componentes de Remotion | portar las tablas de este archivo tal cual; el barrido es un desplazamiento + desenfoque direccional de 3+3 cuadros |
| `sound.py` | puede seguir generando `mix.wav` en Python y Remotion lo usa como `<Audio>` | o portar los niveles: voz −1,5 dBFS pico, música −24, whoosh −20 a −0,2 s del corte |
