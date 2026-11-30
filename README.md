# Jordan Willows 10 · Consejo de Barrio 2027

Página única del Consejo de Barrio del Barrio Jordan Willows 10 (Estaca Lehi Utah Jordan Willows): Plan misional 2027, calendario de actividades, aprobación del obispo y fechas de la estaca. En español e inglés (botón ES | EN).

Enlace: https://jordan-willows-10.github.io/

*Single page for the Jordan Willows 10th Ward Council: 2027 mission plan, activities calendar, bishop approval and stake dates. Spanish and English (ES | EN button).*

## Cómo funciona / How it works

- **La página** (`index.html`) es pública, pero no tiene datos de nadie. Al abrirla pide el nombre y el **código del consejo**.
- **Los datos** (planes, actividades, fechas de la estaca, líderes) se guardan en una **hoja de Google privada**, a través de una app web de Google Apps Script (`google/Codigo.gs`). Lo que guarda una persona lo ven todos los demás (la página revisa cambios cada 15 segundos).
- **El código de acceso** lo revisa Google, no la página. Los códigos se ponen en *Apps Script > Configuración del proyecto > Propiedades del script*:
  - `CLAVE_CONSEJO`: código para todo el consejo.
  - `CLAVE_ADMIN`: código del administrador (autorizar al obispo como aprobador, metas, líderes, respaldos).
  - Para cambiar un código, se cambia ahí; todos tendrán que volver a entrar.
- La dirección de la app web de Google va en `window.JW10_API` dentro de `index.html` (no es secreta).
- Los mensajes de WhatsApp con código `JW27:` y `CAL27:` siguen funcionando igual.
- **Respaldo**: el administrador abre *Más > Respaldo* para descargar o cargar un archivo `.json`. Lo que se borra queda copiado en la pestaña *Papelera* de la hoja.

*The page is public but holds no member data. Data lives in a private Google Sheet through a Google Apps Script web app, which also checks the council code. Codes are set as Script Properties, never in this repository.*

## Reglas

Ver `CLAUDE.md`.
