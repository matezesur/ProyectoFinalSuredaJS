# ProyectoFinalSureda

Simulador interactivo de perfil inversor realizado como proyecto final de JavaScript.

## Descripción

La aplicación simula un flujo completo de asesoramiento financiero básico:

1. El usuario carga datos personales y financieros.
2. El sistema calcula un puntaje de perfil inversor.
3. Se asigna un perfil conservador, moderado o agresivo.
4. Se muestra una cartera modelo sugerida.
5. Se calcula una proyección estimada según capital inicial, aportes mensuales y horizonte.
6. La simulación se guarda en el historial usando localStorage.

## Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript
- Fetch API
- JSON local como base de datos simulada
- SweetAlert2 para reemplazar alert, prompt y confirm
- localStorage para persistencia en navegador

## Archivos principales

- `index.html`: estructura principal de la aplicación.
- `css/style.css`: estilos visuales responsive.
- `js/utils.js`: funciones auxiliares de formato, storage y mensajes.
- `js/app.js`: lógica principal del simulador.
- `data/perfiles.json`: base de datos simulada de perfiles y carteras.
- `data/instrumentos.json`: base de datos simulada de instrumentos financieros.

## Cómo probarlo

Para que Fetch pueda cargar correctamente los archivos JSON, se recomienda abrir el proyecto con Live Server desde Visual Studio Code o con cualquier servidor local.

Pasos sugeridos:

1. Abrir la carpeta `ProyectoFinalSureda` en Visual Studio Code.
2. Instalar la extensión Live Server si no está instalada.
3. Hacer clic derecho sobre `index.html`.
4. Seleccionar `Open with Live Server`.
5. Completar el formulario y probar el flujo completo.

## Aclaración

El simulador es educativo. No representa una recomendación personalizada de inversión.
