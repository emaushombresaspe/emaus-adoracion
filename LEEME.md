# Emaús Aspe — Firebase + Netlify

## Importante antes de publicar

La web está conectada a tu proyecto Firebase, pero las inscripciones NO estarán habilitadas hasta completar la fecha y activar la autenticación y las reglas.

1. En Firebase > Build > Authentication > Get started > Sign-in method, habilita **Anonymous** y guarda.
2. En Firebase > Firestore Database > Rules, pega el contenido de `firestore.rules` y pulsa **Publish**. No uses `allow read, write: if true`.
3. Edita `config.js`: establece `fecha` en formato `AAAA-MM-DD` (p. ej. una fecha real de tu adoración), `lugar`, `horaInicio` y `horaFin`. No uses una fecha inventada.
4. Arrastra **la carpeta que contiene `index.html`** a Netlify > tu proyecto > Deploys (publicación manual).
5. Prueba con dos navegadores diferentes: ambos deben ver los mismos contadores. Comprueba que cada uno solo puede cancelar sus propios turnos.

## Privacidad y limitaciones

- Los nombres se guardan en `/perfiles/{uid}` y solo puede leerlos su propietario desde el cliente. **La organización, con acceso a la consola Firebase, puede consultarlos**, pero no existe todavía un panel de gestión.
- La colección `/turnos` es pública para mostrar ocupación. Contiene **UID anónimo, fecha y hora**, no nombres; el UID es un identificador pseudónimo y no debe tratarse como dato completamente anónimo.
- Los usuarios sin cuenta se identifican mediante Firebase Anonymous Authentication. Si borran datos del navegador o cambian de dispositivo, no podrán cancelar por sí mismos sus turnos anteriores.
- Sin controles adicionales como App Check, verificación o backend, un usuario malintencionado puede crear múltiples cuentas anónimas e inscripciones. Por eso, úsala primero en una prueba controlada y no la consideres un sistema robusto de producción.
- Las reglas validan formato de fecha y hora, pero **no limitan la fecha a un evento aprobado**. No publiques el enlace masivamente sin completar los controles adicionales.
- Revisa obligaciones de protección de datos (información sobre responsable, finalidad, conservación y derechos) antes de recoger nombres reales.
- La configuración Firebase web no es una contraseña. Nunca subas claves de servicio ni credenciales privadas.
