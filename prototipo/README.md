# Guía de demostración: inglés para tu vida real

Abre [`index.html`](./index.html) en un navegador actualizado. El prototipo funciona sin conexión, sin servidores y sin una cuenta de Duolingo. Para empezar con el progreso en cero, usa una ventana privada.

## Recorrido principal

1. Desde **Tu sesión de hoy**, abre **Sesión rápida**. En la primera visita puedes omitir ambas opciones y pulsar **Empezar lección**: el aviso confirma **Trabajo · 5 min** y se abre **Confirma una reunión por correo**.
2. Selecciona “Can you cancel the meeting?” y pulsa **Comprobar**. Lee la pista en el diálogo. Pulsa **Volver a intentar** (o `Esc`) y responde “Yes, Tuesday at 10 works for me.” El diálogo te devuelve al mismo paso.
3. En el segundo paso, arma “I’ll be there at ten.” En el tercero, elige **El informe de ventas**.
4. En **Ver resultados**, muestra las tres frases, el reintento registrado y la racha. La recomendación propone otra situación de trabajo para el mismo ritmo corto. **Ver otra** cambia la sugerencia; **Empezar siguiente** abre la que está a la vista.

Después, cambia de objetivo a **Viajes** o **Vida diaria**. Cada objetivo ofrece tres situaciones distintas. Seleccionar **5**, **10** o **15+ min** ofrece **3**, **4** o **5** pasos, respectivamente. El tiempo orienta la elección: no hay cronómetro.

Si omites una opción, se reutiliza la de la última sesión rápida que empezaste. Volver al inicio desde la configuración sin empezar no cambia tus preferencias.

Desde **Inicio**, también puedes abrir la **Ruta tradicional** (tres situaciones de 5 minutos en un orden fijo) o el **Perfil** (cobertura por objetivo, racha y últimas preferencias). Ambas rutas comparten el historial local; la ruta tradicional no cambia las preferencias adaptativas.

## Cómo leer los resultados

- **Cobertura de práctica** es la proporción de situaciones distintas completadas dentro del objetivo. Una de tres equivale a 33 %. No mide fluidez ni XP; repetir una situación no aumenta ese porcentaje.
- **Racha flexible:** cualquier sesión completada, incluso la de 5 minutos, cuenta para el día. Repetir una lección en la misma fecha no añade días.
- **Recomendación:** elige situaciones nuevas antes de regresar a las anteriores. Si registras un error, sugiere una duración igual o más corta y, cuando es posible, otra situación que trabaja el formato que te costó. Si todo sale al primer intento, sugiere una práctica más larga dentro de las opciones.
- El historial usa el almacenamiento local del navegador. Si está bloqueado o la ventana privada no lo conserva, el prototipo funciona en la pestaña abierta sin guardar entre visitas.

## Verificación técnica

Desde esta carpeta, ejecuta `node --test`. Cubre variedad, duración, reintentos, progreso, racha, el orden fijo y la compatibilidad con el historial existente.

Los scripts clásicos se cargan en orden desde `index.html`: `content.js` contiene las situaciones; `lesson.js`, las reglas de práctica; `profile.js`, las preferencias y el almacenamiento local; `views.js`, las vistas; y `app.js` conecta la navegación y las acciones con el navegador.
