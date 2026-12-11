# Ejemplo completo: "Shipping container bunker"

Es el ejemplo que viene con la skill (`skill_original/examples/shipping-container-bunker/`). No lo hice yo: lo
generó el autor de la skill el 10 de diciembre de 2026. No corrí nada que genere imágenes, video ni voz.

- 59,8 s, 19 escenas, 202 palabras, voz Eric con tempo 1,08, 52 grupos de subtítulos.
- Costo: US$2,61 en VidLab (hoja + 29 imágenes = $0,87; 58 s de clip = $1,74) + 2.050 caracteres de ElevenLabs
  (dos tomas, Eric y Chris).

## Archivos de esta carpeta
| archivo | qué es |
|---|---|
| `guion.txt` | el guion final, tal como se grabó |
| `plan.json` | el plan lleno (igual a `plan.example.json` salvo que las refs son `.jpg`) |
| `prompts/sNN.txt` | el prompt exacto de cada imagen, como se mandó |
| `prompts/sNN_motion.txt` | el prompt exacto de cada clip |
| `captions.json` | los 52 grupos de subtítulos con su inicio y fin |
| `ledger.jsonl` | cada llamada paga, con modelo, precio y hora |
| `cost.json` | el recibo |
| `imagenes/1_imagenes_19_escenas.jpg` | hoja con las 19 imágenes finales |
| `imagenes/2_hoja_de_personajes.jpg` | la hoja de personajes generada (de ahí se recortaron las refs) |
| `imagenes/3_clips_1fps.jpg` | los 19 clips, un cuadro por segundo |
| `imagenes/4_video_final_1fps.jpg` | el video terminado, un cuadro por segundo |

Las referencias recortadas (hero, neighbor, container, setting) están en
`skill_original/examples/shipping-container-bunker/refs/`.

Ojo: 5 prompts (s05, s06, s10, s11, s12) usan la plantilla vieja, y el `cast` de s05 lista al vecino aunque no
aparece en la escena. Ver ERRORES.md, sección D.

## Tiempo de cada escena

Calculado con la misma fórmula que `shots.timings` sobre `vo/words.json`, con tempo 1,08: cada escena va desde su
primera palabra hasta la primera palabra de la siguiente. La última suma 0,8 s de cola. "Clip" es la duración
pedida al modelo, `round(span)` entre 2 y 12, y coincide con el ledger. El movimiento es el del ciclo de 8. El
barrido indica el eje del corte de salida de la escena.

| escena | desde (s) | hasta (s) | dura (s) | clip (s) | cámara | barrido | punch-in | dice |
|---|---|---|---|---|---|---|---|---|
| s01 | 0.00 | 3.67 | 3.67 | 4 | push | horizontal | no | If you bury a shipping container in your backyard, you get a secret bunker. |
| s02 | 3.67 | 5.66 | 2.00 | 2 | drift-left | horizontal | no | You dig a hole as deep as a house, |
| s03 | 5.66 | 7.89 | 2.23 | 2 | push | vertical | no | and a crane drops the box right in. |
| s04 | 7.89 | 12.02 | 4.13 | 4 | drift-up | horizontal | sí | Your neighbor laughs from his deck. "Nice dumpster, pal." |
| s05 | 12.02 | 15.20 | 3.18 | 3 | pull | horizontal | no | You cover it with dirt and roll fresh grass on top. |
| s06 | 15.20 | 16.73 | 1.53 | 2 | drift-right | vertical | no | But after the first big rain, |
| s07 | 16.73 | 19.21 | 2.48 | 2 | push | horizontal | no | the roof sags in like wet cardboard. |
| s08 | 19.21 | 22.45 | 3.24 | 3 | drift-down | horizontal | no | You see, a container is only strong at its four corners. |
| s09 | 22.45 | 24.80 | 2.35 | 2 | push | vertical | no | That's how ships stack them nine high. |
| s10 | 24.80 | 29.84 | 5.04 | 5 | drift-left | horizontal | sí | But the roof is thin steel, and three feet of wet dirt weighs more than ten cars. |
| s11 | 29.84 | 33.93 | 4.09 | 4 | push | horizontal | sí | So, you dig it back up and pour thick concrete walls all around it. |
| s12 | 33.93 | 37.05 | 3.13 | 3 | drift-up | vertical | no | Then one morning, your bunker is sticking out of the lawn. |
| s13 | 37.05 | 38.86 | 1.81 | 2 | pull | horizontal | no | The rain filled the ground with water, |
| s14 | 38.86 | 42.01 | 3.15 | 3 | drift-right | horizontal | no | and your empty box floats up like a beach ball in a pool. |
| s15 | 42.01 | 45.36 | 3.35 | 3 | push | vertical | no | So, you strap it to a slab of concrete as heavy as a truck. |
| s16 | 45.36 | 49.46 | 4.10 | 4 | drift-down | horizontal | sí | That's why the fuel tanks under every gas station are strapped to concrete. |
| s17 | 49.46 | 52.46 | 3.00 | 3 | push | horizontal | no | Then one night, the tornado sirens go off. |
| s18 | 52.46 | 54.28 | 1.82 | 2 | drift-left | vertical | no | You climb down and shut the hatch. |
| s19 | 54.28 | 59.77 | 5.50 | 5 | push | — (último) | sí | Ten seconds later, someone is banging on it. It's your neighbor. "Got room in that dumpster?" |

Escenas en corte (la descripción dice "cutaway"): s01, s02, s03, s05, s06, s10, s11, s13, s15, s16, s18, o sea 11 de 19.
Analogías y lugares lejanos (`world: false`): s08, s09, s14, s16.

## Un prompt completo, armado (s01)

Imagen (`prompts/s01.txt`), con las referencias HERO, CONTAINER y SETTING adjuntas en ese orden:
```
The attached reference images show, in order: HERO, CONTAINER, SETTING. Copy only how they look (face, hair, clothes, colors, materials). Do NOT copy their pose, their place or the framing. Make a NEW shot with its own camera angle and composition:

Wide cutaway shot of the backyard. Under the lawn, inside the cross-section of the ground, the green shipping container lies buried and lit warmly from inside: a cot, shelves of canned food and a lamp. The HERO stands inside the buried container smiling. On the lawn above, a round metal hatch with a ladder going down into it. The white house and the neighbor's blue house with the deck stand in the background. The container is only underground, never on the lawn.

The ground is shown as a cutaway cross-section, its front face cut flat like a slice of cake, showing clean layers: green grass and dark brown topsoil on top, a thick band of orange clay, then grey gravel and rocks below.

In this shot: HERO: a man in his 30s with short brown hair and a short brown beard, red t-shirt, dark grey cargo shorts, white sneakers. CONTAINER: a dark green 20-foot steel shipping container with corrugated walls and double doors on one end. SETTING: a suburban backyard behind a white two-story house with a grey roof; to the right, behind a wooden fence, the neighbor's light blue house with a raised wooden deck.

Only HERO appears in this shot, each exactly once. No other people.

3D animated explainer render, clean stylized realism like a high-end Unreal Engine 5 educational cartoon: soft bright daylight, smooth simple characters with slightly cartoon proportions, crisp clean textures, gentle depth of field, saturated but natural colors. Vertical 9:16 frame. Absolutely no text, no letters, no numbers, no signs with writing, no logos, no watermark, no captions.
```
Clip (`prompts/s01_motion.txt`), 4 s, seedance-1.0-pro-fast 720p, con `shots/s01.png` como primer cuadro:
```
Slow camera push in toward the glowing container under the lawn. The hero looks around the bunker and nods. The lamp light flickers softly. Smooth 3D animation, same render style, the camera moves slowly and steadily, no cuts, no text.
```
