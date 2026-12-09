# La Biblia resumida

App web instalable con los 66 libros de la Biblia (Reina-Valera) resumidos, con sus temas y personajes. Funciona en iPhone y Android.

## Qué hay en cada carpeta

| Archivo o carpeta | Para qué sirve |
| --- | --- |
| `index.html` | La página principal de la app |
| `css/estilos.css` | Colores, letras y diseño |
| `js/app.js` | Las pantallas y cómo funcionan |
| `data/libros.json` | Lista de los 66 libros y sus grupos |
| `data/libros/` | El contenido de los 66 libros, un archivo por libro (por ejemplo `genesis.json`) |
| `icons/` | Ícono de la app |
| `manifest.json` y `sw.js` | Permiten instalarla y usarla sin internet |

## Publicarla en GitHub Pages (una sola vez)

1. Crea un repositorio nuevo en GitHub, por ejemplo `biblia-resumida`.
2. Sube **todo el contenido** de esta carpeta (con Visual Studio Code o arrastrando los archivos en la página de GitHub).
3. En el repositorio entra a **Settings › Pages**.
4. En "Branch" elige `main` y la carpeta `/ (root)`, y presiona **Save**.
5. En uno o dos minutos tu app queda en: `https://TU-USUARIO.github.io/biblia-resumida/`

## Instalarla en el celular

- **iPhone:** abre el enlace en **Safari** › botón Compartir › **Agregar a pantalla de inicio**.
- **Android:** abre el enlace en **Chrome** › menú (⋮) › **Instalar app** o **Agregar a pantalla principal**.

## Corregir o cambiar el contenido de un libro

1. Abre en Visual Studio Code el archivo del libro dentro de `data/libros/`, por ejemplo `exodo.json`.
2. Cambia el texto que quieras: autor, versículo clave, introducción, partes, hechos clave, temas o personajes.
3. Para agregar un personaje, copia uno existente, pégalo debajo y cambia sus datos. En `"tipo"` escribe `"principal"` o `"secundario"`.
4. Sube los cambios a GitHub. La app se actualiza sola (cierra y vuelve a abrir la app en el celular).

Si un libro tiene `"disponible": true` en `data/libros.json`, se muestra su resumen. Si se lo quitas, aparece como "Próximamente".

## Probarla en el computador antes de subirla

En Visual Studio Code instala la extensión **Live Server**, abre `index.html` y presiona **Go Live**. Si abres `index.html` con doble clic, el contenido no carga.

## Cuidado al editar los .json

- Cada texto va entre comillas `"…"`.
- Entre un elemento y otro va una coma, pero **no** después del último.
- Si después de un cambio la app no carga, lo más probable es que falte o sobre una coma.
