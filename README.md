# AguaFix - Front web

Pagina web estatica (HTML + CSS + JavaScript, sin dependencias) para que los ciudadanos usen AguaFix:

- Registro e inicio de sesion
- Crear un reporte con foto (se sube a S3 a traves de la API)
- Ver la lista de reportes con su foto

## Configuracion

Edita `config.js` y pon la URL de la API publicada (el dominio de No-IP, **no localhost**):

```js
window.AGUAFIX_API_URL = "http://aguafix-equipo1.ddns.net";
```

## Ejecutar

Abre `index.html` en el navegador, o sirvelo con `npx serve .` y entra a la URL que indique.

> La API publicada usa **HTTP** (sin certificado). Un navegador bloquea llamadas HTTP desde paginas HTTPS
> ("contenido mixto"), por eso el front no debe publicarse en un hosting con HTTPS forzado
> (por ejemplo GitHub Pages). Ejecutarlo localmente o desde un sitio HTTP funciona.

## Notas

- La API no entrega token al hacer login: el front guarda los datos del usuario en `localStorage` como sesion.
- El texto de los reportes se muestra con `textContent` (no `innerHTML`) para evitar XSS.
