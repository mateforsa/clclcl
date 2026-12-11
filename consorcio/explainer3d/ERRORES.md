# explainer3d-reel: errores conocidos y cómo se arreglan

Primero, los problemas que documenta la propia skill (sección "Gotchas" de SKILL.md y la experiencia del ejemplo).
Después, cinco problemas que encontré leyendo el código y el ejemplo y que la skill no menciona.

## A. Problemas de imagen (documentados por la skill)

| problema | por qué pasa | cómo lo arreglan las reglas |
|---|---|---|
| **La composición de la hoja de personajes se copia en todas las escenas** | se usó la hoja entera como referencia. En la primera tanda, el vecino salió en 13 de 18 escenas, el héroe dos veces en el mismo cuadro y el contenedor parado en el pasto cuando tenía que estar enterrado | nunca se pasa la hoja entera: se recorta una referencia por clave (`shots.py crop`) y cada escena lleva solo las de su `cast` |
| **Aparece gente que no debería** | el modelo completa la escena con gente | decir dónde está cada uno en `image` ("He is alone on the deck", "Nobody is outside") y la regla automática `Only X appears in this shot, each exactly once. No other people.` / `No people appear in this shot.` |
| **Una persona aparece dos veces** | mezcla la referencia con la descripción | "each exactly once" en el prompt; si igual sale, se rehace la imagen |
| **Lo enterrado aparece arriba de la tierra** (el contenedor al lado del pozo) | el modelo quiere mostrar el objeto entero | en la escena: "The container is only underground, never on the lawn." y, si el objeto no está en la escena, la frase de `absent` ("There is NO shipping container standing on the lawn or anywhere above ground in this shot.") |
| **La escena copia el encuadre de la referencia** | se redactó como edición ("change the box to...") | siempre "Copy only how they look ... Do NOT copy their pose, their place or the framing. Make a NEW shot with its own camera angle and composition" |
| **Texto, letras o números en la imagen** | carteles, etiquetas, sirenas, surtidores | `style` termina en "Absolutely no text, no letters, no numbers, no signs with writing, no logos, no watermark, no captions."; nunca se pide texto en un prompt; si igual aparece, se rehace. Todo texto en pantalla lo pone la edición |
| **content_policy** (falla la generación) | en el ejemplo, s13: agua subiendo alrededor de una caja | no se cobra; se cambia la redacción y se vuelve a correr |
| **La imagen no muestra su línea** | descripción vaga | la analogía se muestra literal (diez autos apilados sobre el pasto), cada oración del guion tiene que poder dibujarse |
| **Personajes que cambian de cara entre escenas** | sin referencia o con descripción distinta | referencia recortada + la misma descripción textual de `cast` repetida en cada prompt; las analogías (`world: false`) no llevan personajes del elenco |

En el ejemplo se rehicieron 9 de 19 imágenes (s01, s02, s03, s04, s07, s15, s17, s18, s19) y s13 se reintentó por
content_policy: 30 imágenes en total contando la hoja.

## B. Problemas de clip (documentados)

| problema | arreglo |
|---|---|
| Se derrite una cara | rehacer el clip (`--only sNN`); si sigue, rehacer la imagen con la cara más grande o más de frente |
| Aparece texto en el clip | `motion_suffix` termina en "no cuts, no text."; rehacer |
| No se mueve lo que tenía que moverse | reescribir `motion` con una sola acción física concreta y rehacer |
| El clip no llega a la imagen final que se necesita ("la caja cae DENTRO del pozo y queda justo acá") | seedance-1.0-pro-fast usa solo el primer cuadro: usar wan-3.0 con `--end` (cuadro inicial y final), a 1,7-2,3 veces el precio |
| Escenas de menos de 2 s | igual se cobran 2 s de clip: unir las líneas cortas con la escena anterior o la siguiente |
| Se corta el timing de todo el video | los `say` no coinciden palabra por palabra con el guion grabado: `shots.py` avisa ("the shots say X words, the narration has Y") |

En el ejemplo no hubo que rehacer ningún clip: 19 llamadas, una por escena.

## C. Edición (documentado)
- Los subtítulos tienen que caer sobre la imagen y nunca sobre una cara: se controla mirando la hoja del video. Si
  tapan una cara, se mueve `caption_y` o se rehace la imagen con la cara más arriba.

## D. Problemas que encontré en el código y que la skill no menciona

1. **`shots.py cast` falla con el plan de ejemplo.** El código usa `plan['cast_sheet']`, pero ni `plan.example.json`
   ni el plan del ejemplo tienen esa clave: da `KeyError`. Hay que agregar `"cast_sheet": ""` (o un texto como
   "Each character and prop shown separately.") al plan.
2. **`still: true` no funciona hasta el final.** `shots.py clips` saltea la escena, pero `build.py` exige
   `clips/<id>.mp4` y corta con "missing ...". No existe en el código el plan B de "imagen fija con zoom": si un clip
   no sale, hay que convertir la imagen en un MP4 a mano (por ejemplo con ffmpeg `-loop 1`) o rehacer el clip.
3. **5 de los 19 prompts del ejemplo usan una versión vieja de la plantilla** (s05, s06, s10, s11, s12). Empiezan con
   "Use the attached reference images only for how the characters, props, houses and render style look...", ponen
   "Cast and place:" con todo el elenco, y no tienen la regla "Only X appears". Son anteriores a la corrección del recorte
   por personaje. La plantilla vigente es la de `shots.py` (está copiada en PIPELINE.md).
4. **El `cast` de s05 en el plan del ejemplo lista a NEIGHBOR**, aunque el vecino no está en esa escena (el héroe
   pone pasto solo). Con la plantilla vigente, eso adjunta la referencia del vecino y pide "Only HERO and NEIGHBOR
   appear": el vecino aparecería. Cuidado al copiar el ejemplo.
5. **No hay reglas específicas para manos, ni normalización de loudness.** La skill no tiene una regla para manos
   deformes (se controla a ojo y se rehace). El audio se normaliza por pico (voz −1,5 dBFS), no a −14 LUFS: si tu
   pipeline exige LUFS, hay que agregarlo.

## E. Cosas a tener en cuenta al portar a Monid / Fish Audio / Remotion
- El corte de subtítulos depende de que cada palabra de `words.json` traiga su puntuación pegada ("backyard,"). Si
  Fish Audio devuelve palabras sin puntuación, hay que volver a pegarlas desde el guion, o los grupos salen mal.
- El conteo de palabras tiene que coincidir exactamente: los números escritos en letras ("nine high") evitan que el TTS
  los normalice y cambie la cantidad de palabras.
- seedance-2.0 puede tener duraciones permitidas distintas de 2-12 s enteros: redondear hacia arriba y dejar que la
  edición estire o recorte al span.
