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
- **Formato B con el Consorcio Torre Molla:** el "vecino que se burla" ya existe en tu serie. El protagonista puede ser Paco Gerte o Dolores Delano, y el que se burla Jorge Nitales o Rosa Melpito. Cada historia tiene que tener un dato real verificado con fuente.
- **Visual:** 3D de dibujo animado, la mayoría en corte, como en la skill explainer3d-reel. Hace falta saldo de imágenes y clips; ver la respuesta anterior.
- **Control:** pasar cada guion por `investigacion-vecinos/revisar_copia.py` contra estas 212 transcripciones antes de grabar.
