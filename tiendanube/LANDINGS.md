# 5 landings para Mates Forsa (Tiendanube, plantilla Rio)

Revisé la tienda el 29/12/2026 (matesforsa.mitiendanube.com). Lo que vi en el código de la página (DATO):
- Plantilla **Rio**, fondo negro (#0A0809), texto gris (#BFBABA), botones marrones (#5C4535), letra Plus Jakarta Sans.
- Barra de arriba: "TRANSFERENCIA 20% OFF | ENVÍOS A AVELLANEDA Y ALREDEDORES EN EL DÍA".
- Inicio: categorías (Torpedos, Imperiales, Camioneros, Bombillas, Materas, Termos), "LOS MÁS ELEGIDOS", "INGRESOS NUEVOS" y newsletter.
- 7 productos de la portada aparecen **sin stock** (Canasta cuero crudo, Imperial cuero crudo al tiento, Camionero criollo alpaca, Torpedo cuero crudo, Mate galleta, Bombillón mini, Imperial algarrobo base alpaca).
- Las fotos no las pude ver (el servidor de imágenes de Tiendanube no está habilitado en esta sesión).

Reglas de Tiendanube (fuente: ayuda.tiendanube.com, "Edición avanzada de CSS"):
- El CSS **solo cambia lo que existe**: no agrega secciones. Las secciones se ordenan en Diseño → Editar diseño → Página de inicio.
- Se pega en Diseño → Editar diseño → Edición avanzada de CSS (máx. 58.000 caracteres).
- Si cambiás de plantilla se pierde el CSS. Guardá estos archivos.
- Usá **un solo** CSS por vez (no pegues dos landings juntas).
- Tu tienda **ya tiene un CSS propio** (el recuadro dorado del precio con transferencia, la barra animada, etc.). Cada landing **reemplaza** ese CSS: borrá el que está y pegá el nuevo. La copia del actual está en `css/0_CSS_ACTUAL_copia_de_seguridad.css` por si querés volver.
- Capturas de cómo queda cada una (celular, sacadas el 29/12/2026 sobre tu tienda real): carpeta `capturas/`.

Los CSS están en `css/`. **No están probados en la tienda real** (SUPOSICIÓN: los nombres de clases salen del código de tu inicio, pero puede haber detalles que choquen). Probalo primero en un **borrador** del diseño.

| # | Nombre | Para qué sirve | Orden de secciones en Rio (de arriba a abajo) | CSS |
|---|---|---|---|---|
| 1 | Cuero y fuego (premium oscuro) | Vender los mates caros (torpedos joyeros, bombillones) | Banner con foto del mate en la mano → Destacados con **producto principal** (Torpedo Joyero) → Categorías → Testimonios → Mensaje institucional ("Hechos a mano en…") → Newsletter | css/1_cuero_y_fuego.css |
| 2 | Regalo | Navidad, Día del Padre, Reyes | Banner "El regalo que se usa todos los días" → Categorías (Mates, Bombillas, Materas) → Destacados (combos) → Testimonios → Newsletter | css/2_regalo.css |
| 3 | 20% por transferencia | Que el descuento se vea antes que nada | Barra animada con el 20% → Banner con el precio con descuento → Más elegidos → Ingresos nuevos → Testimonios | css/3_transferencia.css |
| 4 | Catálogo limpio (fondo claro) | Que las fotos sean protagonistas, estilo de las tiendas Rio que cita Tiendanube | Banner sin texto → Categorías → Ingresos nuevos → Más elegidos → Newsletter | css/4_catalogo_claro.css |
| 5 | Criollo (verde yerba y madera) | Algarrobo, cuero crudo, contar el oficio | Video ("Cómo curar tu mate") → Mensaje institucional → Categorías → Destacados → Testimonios → Newsletter | css/5_criollo.css |

## Antes de cualquier landing (lo que más pesa, según las guías de 2026)
1. Sacá de la portada los productos sin stock, o ponelos al final: hoy hay 7 en "Ingresos nuevos" / destacados.
2. Activá la sección **Testimonios** de Rio con reseñas con nombre (según un estudio citado por Shopify, es lo que más sube la conversión).
3. Cerca del precio: envío, devolución y el 20% por transferencia.
4. Arriba de todo, sin bajar: qué vendés y un solo botón.

## Extra: movimiento (`css/extra_movimiento.css`)
Se pega **debajo** de una landing (probado sobre la 1, Cuero y fuego). Solo CSS. Video de muestra: `capturas/movimiento_cuero_y_fuego.mp4`.
1. Tarjetas y títulos que aparecen subiendo al bajar (scroll). Funciona en Chrome/Edge desde 2023 y Safari 26 (fuentes: developer.chrome.com, webkit.org). En navegadores viejos simplemente no se mueve.
2. Foto que se acerca y tarjeta que se levanta al pasar el mouse o tocar.
3. Brillo que cruza la etiqueta "% OFF".
4. El precio con transferencia late suave.
5. Las categorías "respiran" con un aro dorado, una tras otra.
6. Reflejo en los botones al pasar el mouse.
7. El botón de WhatsApp late.
Quien tenga activado "reducir movimiento" en su celular lo ve todo quieto.
