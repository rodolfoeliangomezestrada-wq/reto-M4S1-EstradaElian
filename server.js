
require('dotenv').config();             
const express = require('express');
const app = express();

const PUERTO = process.env.PORT || 3000;
const ALUMNO = process.env.NOMBRE_ALUMNO || 'Estudiante CECyTEH';
const GRUPO  = process.env.GRUPO || 'Sin grupo';

// --- Seguridad: no revelar que usamos Express ---
app.disable('x-powered-by');

// --- Seguridad: cabeceras recomendadas por securityheaders.com ---
app.use((req, res, next) => {
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'");
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

app.use(express.urlencoded({ extended: true })); // Para leer formularios POST
app.use(express.static('public'));               // estilos.css y favicon.svg

// Escapa texto para mostrarlo de forma segura en HTML
function limpiar(texto) {
  return String(texto)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

// Plantilla de la página
function pagina(contenido) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Calculadora de promedio de tres calificaciones para alumnos del CECyTEH, publicada en Render.">
  <title>Calculadora de Promedio - CECyTEH</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/estilos.css">
</head>
<body>
  <main class="tarjeta">
    <h1>🎓 Calculadora de Promedio</h1>
    <p class="sub">Desarrollada por <strong>${limpiar(ALUMNO)}</strong> · Grupo ${limpiar(GRUPO)}</p>
    ${contenido}
  </main>
  <footer>☁️ Publicada en Render · M4S1 CECyTEH</footer>
</body>
</html>`;
}

const formulario = `
  <form action="/calcular" method="POST">
    <label for="nombre">Nombre del alumno:</label>
    <input type="text" id="nombre" name="nombre" required placeholder="Ej. Ana Torres">
    <label for="cal1">Calificación 1:</label>
    <input type="number" id="cal1" name="cal1" min="0" max="10" step="0.1" required>
    <label for="cal2">Calificación 2:</label>
    <input type="number" id="cal2" name="cal2" min="0" max="10" step="0.1" required>
    <label for="cal3">Calificación 3:</label>
    <input type="number" id="cal3" name="cal3" min="0" max="10" step="0.1" required>
    <button type="submit">Calcular promedio</button>
  </form>`;

app.get('/', (req, res) => {
  res.send(pagina(formulario));
});

app.post('/calcular', (req, res) => {
  const nombre = (req.body.nombre || '').trim();
  const cals = [req.body.cal1, req.body.cal2, req.body.cal3].map(Number);

  const valido = nombre !== '' && cals.every(c => !isNaN(c) && c >= 0 && c <= 10);
  if (!valido) {
    return res.status(400).send(pagina(`<p class="error">❌ Datos inválidos: el nombre es obligatorio y las calificaciones deben estar entre 0 y 10.</p>
      <a href="/">Volver</a>`));
  }

  const promedio = cals.reduce((a, b) => a + b, 0) / cals.length;
  const aprobado = promedio >= 6;

  res.send(pagina(`
    <div class="resultado ${aprobado ? 'ok' : 'mal'}">
      <p>Alumno: <strong>${limpiar(nombre)}</strong></p>
      <p>Calificaciones: ${cals.join(', ')}</p>
      <p class="promedio">Promedio: ${promedio.toFixed(2)}</p>
      <p><strong>${aprobado ? '✅ APROBADO' : '❌ REPROBADO'}</strong></p>
    </div>
    <a href="/">Calcular otro promedio</a>`));
});

app.get('/salud', (req, res) => {
  res.json({ estado: 'ok', alumno: ALUMNO });
});

// Página 404 personalizada (debe ir al final)
app.use((req, res) => {
  res.status(404).send(pagina(`<p class="error">🔍 Error 404: la página que buscas no existe.</p>
    <a href="/">Regresar al inicio</a>`));
});

app.listen(PUERTO, () => {
  console.log(`Servidor escuchando en el puerto ${PUERTO}`);
});
