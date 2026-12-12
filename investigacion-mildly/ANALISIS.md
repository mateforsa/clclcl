# Análisis del canal @MildlyElsewhere (YouTube) — 12/12/2026

**Fuente:** lista de videos de scrapecreators y transcripciones de anyapi, vía Monid, bajadas el 12/12/2026. Los archivos están en `datos/`.
**Qué se analizó:** los 208 Shorts y los 4 videos largos del canal: títulos, descripciones, vistas y transcripción con tiempos de cada video.
**Qué NO se pudo ver:** la imagen de los videos. Las miniaturas y los videos de YouTube están bloqueados en este entorno. Lo visual sale de lo que dicen las descripciones y los textos, no de mirar los cuadros.

## Números (DATO)
- Mediana de vistas: **173.093**. Máximo: **48.509.682** ("He Flooded His Own Basement Before the River Could").
- Hay 62 Shorts con 3 veces la mediana o más, y 31 con 10 veces o más. Alcanzan para sacar conclusiones.
- Los 25 Shorts más vistos tienen una mediana de **220 palabras y 65 segundos** (unas 190 palabras por minuto). El resto tiene una mediana de **91 palabras y 32 segundos**.
- La descripción del canal dice que son animaciones 3D, "simplified, sped-up pictures", ilustraciones y no filmaciones reales.

## Los 3 formatos del canal (DATO: cantidad y vistas por grupo)

| Formato | Cantidad | Mediana de vistas | Con ≥10x la mediana | Duración |
|---|---|---|---|---|
| **A · Cadena "Si hacés X…"**: un problema, un arreglo, otro problema, otro arreglo | 48 | 229.275 | 14 | 71 s |
| **B · "Él hizo algo raro antes del desastre"**, con un vecino que se burla | 16 | **686.838** | 5 | 72 s |
| **C · "Esto acaba de pasar"**: una explicación corta de un hecho | 125 | 148.453 | 11 | 29 s |
| D · Otros (incluye un video pago de una marca de limpieza) | 19 | 136.546 | 1 | 33 s |

**Conclusión (SUPOSICIÓN, con base en los datos):** los formatos largos con historia (A y B) rinden mucho más que las explicaciones cortas, y el **B** tiene la mejor mediana, aunque son pocos videos (16).

## Cómo está escrito el formato A (DATO: aparece en las transcripciones)
1. **Gancho:** la frase "If you dig a hole…, you have a…" adelanta todo el video en una línea.
2. Lo hacés vos, en segunda persona y en presente.
3. **"But…"**: aparece un problema que se puede ver (el techo se cae, el zorro excava, el barco se tumba).
4. **"So you…"**: el arreglo, concreto y visual.
5. Se repite de 4 a 6 veces. Cada arreglo trae el problema siguiente.
6. **"You see,…"**: la explicación física, con una comparación cotidiana ("como un camión estacionado", "como una lata de gaseosa", "como en un vaso frío").
7. **"This is a [nombre]… and that's why…"**: el nombre real de la solución y un dato real que se puede ver en el mundo.
8. **Cierre:** "Congratulations, you have built a…", o una vuelta al vecino o al gancho.

## Cómo está escrito el formato B (DATO)
1. **Gancho:** "He [hizo algo absurdo] before [el desastre]".
2. Todos hacen lo normal y él hace lo raro.
3. **El vecino se burla con una frase citada** ("You're early", "Baking it?").
4. **El pueblo le pone un apodo** ("the indoor pool", "the baked potato").
5. Llega el desastre y al vecino que hizo lo normal le empieza a ir mal, con un detalle chico que crece (una grieta fina como un pelo que después entra un dedo).
6. **"You see,…"**: la física, con una comparación cotidiana.
7. **"…really…"**: un dato real ("Flood guides really say…", "Fire crews really wrap cabins like this").
8. **Cierre:** la imagen final de los dos, él bien y el vecino mal, sin moraleja dicha.

## Reglas de escritura de todo el canal (DATO)
- Frases cortas, en presente, sin adjetivos de exageración.
- Cada frase se puede dibujar.
- Los números son concretos (60 ft, 6.000 toneladas, 15.000 grapas).
- No hay preguntas al público ni pedidos de "seguime".
- Usa "But" mucho más en el top 25 (76%) que en el resto (39%), y "If you" también (48% contra 19%).

## Cómo lo adaptamos a español (SUPOSICIÓN: mi recomendación)
- **Qué copiamos:** la mecánica y el ritmo. NO traducimos sus historias, sus frases ni sus ejemplos (no usar el sótano inundado, el papel aluminio, el pozo de 60 pies, el gallinero, el dique seco).
- **Largo:** el castellano dice lo mismo con más sílabas. Apuntar a **190–210 palabras para 65–72 segundos** con la voz a velocidad 1,1.
- **Personajes:** propios de este formato, sin relación con el Consorcio Torre Molla (decisión del dueño, 12/12/2026).
- **Visual:** 3D de dibujo animado, la mayoría en corte, como en la skill explainer3d-reel. Hace falta saldo de imágenes y clips; ver la respuesta anterior.
- **Control:** pasar cada guion por `investigacion-vecinos/revisar_copia.py` contra estas 212 transcripciones antes de grabar.

## Lo visual (DATO: dos videos que mandó el dueño, vistos cuadro por cuadro, 12/12/2026)
Los videos son "He Filled a Pool in the Desert for 6,000 Thirsty Camels" (70,6 s) y el del huracán con las vacas pintadas (61,1 s). Las hojas de cuadros están en `capturas/`.

- **Estilo:** 3D semirrealista, con aspecto de videojuego o de render de Unreal: luz de sol cálida, cielos con nubes reales y texturas creíbles (chapa oxidada, arena, madera pintada). Los personajes son simples, chicos en el cuadro, casi siempre de cuerpo entero y con poca cara. **No es dibujo animado.**
- **Planos:** cambia de plano cada **2 a 3 segundos**. En 70 segundos hay entre 25 y 30 planos. Se repite el mismo lugar desde ángulos distintos: lejos, medio, cerca.
- **Cámara:** nunca está quieta. Se mueve lento, como un dron (acercamientos, vuelos laterales, vistas desde arriba, cenitales de la manada o del corral).
- **Transición:** un **barrido rápido con desenfoque de movimiento** de unos 0,3–0,5 segundos entre planos. No hay cortes secos ni fundidos.
- **Subtítulos:** letra **blanca, simple, sin contorno**, con una sombra suave. Son **2 a 5 palabras, en dos renglones** centrados, más o menos al **65% de la altura** (abajo del centro). Cambian con la voz y no resaltan ninguna palabra.
- **Marca:** el nombre del canal, chico, gris y transparente, arriba a la derecha y fijo todo el video.
- **Corte de los planos:** casi no hay escenas en corte en estos dos videos. Usan vistas aéreas y planos adentro de los lugares (adentro del granero mientras entra el agua).
- **Sonido:** hay un fondo constante (música o ambiente) que nunca baja de unos −38 dB, más la voz de un narrador tranquilo.
- **Cómo cuenta con imágenes:** cada frase del guion tiene su plano. Lo que dice la voz se ve en ese momento: "padlocks his water tank" muestra al vecino poniendo el candado, y "chest-deep" muestra el agua a la altura del pecho.
- **Cierre:** el último plano es amplio y tranquilo (la vaca en una isla, la vista aérea del pueblo).

### Qué cambia para producirlos (SUPOSICIÓN)
- Hacen falta **25–30 planos por video**, no 15–20. Se puede sacar 2 planos de un mismo clip de 5 segundos, usando partes distintas del clip.
- Las imágenes tienen que ser **3D semirrealistas**, no dibujo animado. El prompt de estilo tiene que pedir eso.
- Los subtítulos son más simples que los de los videos de humor: blancos, sin contorno y sin palabras en color.
