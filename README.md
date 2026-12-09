# Cine Cóndor

Simulador para practicar vistas, sinónimos e índices en SQL Server con un cine (ficticio): vistas para cada área, el orden fuera de la vista, WITH CHECK OPTION, un sinónimo tras mover una tabla de esquema e índices para consultas lentas.

## Cómo se usa

- Se escribe el nombre y se empieza. No hay límite de tiempo: el avance se guarda en el dispositivo.
- Cada paso trae su ficha (lo que debe saber, la misión y cómo se resuelve). Se arma con fichas y se toca Ejecutar: se ve lo que respondió SQL Server, las comprobaciones y el plan de ejecución, calculados antes con cada combinación posible.
- Cada paso vale 0,50 al primer intento y 0,25 al segundo. Al final, un informe con aciertos, errores y retroalimentación de cada paso, que se descarga en PDF con un código de verificación.

## Cómo se corre

Es una página estática: basta con servir la carpeta (por ejemplo, `python -m http.server`) y abrir `index.html`.

## Archivos

- `index.html`, `estilos.css`: la página.
- `app.js`: los pasos, el informe y el PDF.
- `cifra.js`: abre los pasos y las respuestas, que van cifrados con AES-GCM.
- `stickers.js`: los dibujos.
- `datos.js` y `d/`: los pasos cifrados de cada variante.
