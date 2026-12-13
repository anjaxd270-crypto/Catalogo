# Motor de catálogo digital (fase 1: funcionalidad)

Sin compilación ni instalación. El contenido actual es **temporal**, solo para probar.

## Abrirlo

- **Rápido:** doble clic en `index.html`. Sin servidor, el navegador limita tres cosas: el PDF usa su visor propio, no hay vista previa de texto y "Comprobar archivos" verifica menos.
- **Completo (recomendado):** dentro de la carpeta, `python -m http.server 8000` y abrir `http://localhost:8000`.
- **Desde el celular:** con la misma red Wi-Fi, abrir `http://IP-DE-SU-PC:8000`.

## Controles

| Acción | Cómo |
|---|---|
| Pasar página | Botones ‹ ›, flechas, Re Pág / Av Pág, deslizar o arrastrar |
| Primera / última | Inicio / Fin |
| Índice | Botón "Índice" o tecla I |
| Ir a una página | Barra de progreso |
| Regresar | "Volver" o el botón atrás del navegador |
| Cerrar visor o ficha | "Cerrar", Esc o atrás |
| Zoom de imagen | + − 0, rueda, pellizco, doble clic o doble toque |

## Agregar contenido (solo `data/catalog.js`)

1. Copie los archivos a `assets/`.
2. Declare cada uno en `resources` con un `id` único.
3. Úselo desde `products` o desde los bloques de una página.

```js
resources: [{ id: 'foto-sala', type: 'image', title: 'Sala', src: 'assets/sala.jpg', thumb: 'assets/sala-mini.jpg' }],
pages: [{ id: 'sala', category: 'cat-a', order: 4, title: 'Sala', blocks: [{ type: 'image', resource: 'foto-sala' }] }]
```

El orden lo dan `order` de la categoría y luego `order` de la página.

| Tipo de recurso | Campos |
|---|---|
| `image` | `src`, opcional `thumb`, `alt` |
| `video` | `src`, opcional `sources` (MP4 y WebM), `poster` |
| `pdf` | `src` |
| `document` | `src` (txt, md, csv, json y pdf se ven; otros se descargan) |
| `presentation` | `src`, y `preview` (PDF exportado) o `embed` (URL) |
| `embed` | `src` (URL que permita incrustarse) |
| `link` | `url` |

| Bloque de página | Campos |
|---|---|
| `heading`, `text` | `text` |
| `image`, `video`, `resource` | `resource` |
| `gallery` | `resources` (lista) |
| `products` | `products` (lista) |
| `pageLink` | `page`, opcional `label` |
| `toc` | índice de secciones |

Después de editar, revise: `node tools/validate.js` (opcional, requiere Node), o Índice → Diagnóstico.
Los 3 errores "no-existe" que aparecen ahora son intencionales: borre los recursos `roto-*` y la página `errores` cuando ya no los necesite.

## Estructura

```
index.html          estructura
css/theme.css       colores y medidas (aquí empieza la fase de diseño)
css/                disposición, libro y visores
data/catalog.js     contenido
js/core, data       utilidades, validación, modelo
js/content          bloques y carga diferida
js/book             páginas en memoria y giro de hoja
js/nav              rutas e historial
js/viewers          imagen, video, documentos, enlaces
js/ui, app.js       paneles y arranque
vendor/pdfjs        PDF.js 4.10.38 (Apache-2.0), única dependencia; se carga solo al abrir un PDF
```

Nuevo tipo de bloque: agregarlo en `js/content/blocks.js` y sus campos en `js/data/validator.js`.
Nuevo visor: `Catalogo.viewers.tipo = (recurso, caja, api) => limpieza` y declarar el tipo en `validator.js`.

## Comportamiento y límites

- Doble página si el área mide al menos 760 × 480 y es apaisada; si no, una sola.
- La hoja gira rígida, con perspectiva y sombras. No se curva como papel.
- PowerPoint no se puede mostrar en un navegador: exporte a PDF y póngalo en `preview`.
- Con "movimiento reducido" activado en el sistema, el cambio con botones es inmediato.
- Probado en Chromium (escritorio y emulación de celulares y tablet). Falta probar en iPhone y Android reales, Safari y Firefox.
