# Isabella XV · Vercel y Upstash

Usa Node 24. Extrae la carpeta completa y coloca su contenido en la raíz del repositorio. No mezcles la carpeta con el servidor SQLite anterior.

## Primer ingreso
1. Regenera el token REST de Upstash que se compartió en la conversación. Copia .env.example como .env y completa UPSTASH_REDIS_REST_TOKEN con el token de lectura y escritura nuevo. La URL debe comenzar con https:// sin barra invertida.
2. Ejecuta npm start y abre http://localhost:3000/admin. Inicia sesión con el usuario admin y la clave inicial acordada. Elige una clave privada nueva de 12 caracteres o más antes de publicar. El usuario ya se encuentra en Redis. El cambio de clave también se guarda allí.
3. Sube los archivos a GitHub. .env está excluido. En Vercel importa el repositorio como Other, directorio raíz donde está vercel.json, comando npm run build, salida public. Configura UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN en Environment Variables. Despliega.
4. Desde el dominio definitivo abre /admin y crea una invitación por familia, indicando cupos e idioma. Copia el enlace desde ese dominio. En / se presenta la versión general. Solo /CODIGO permite enviar la respuesta. Respuesta en el panel muestra los datos y Exportar CSV descarga el listado. Desactivar conserva la información. Eliminar borra la invitación y sus respuestas.
5. Coloca fotografías numeradas en public/fotos y vuelve a desplegar. La compilación genera la lista. El álbum sin imágenes usa seis marcos.

Los registros de SQLite anteriores no se importan automáticamente. El panel usa isabella:xv27: en Redis. Los enlaces son personales y quien tenga el código podrá cambiar el total confirmado hasta el 23/01/2027 inclusive, hora de Virginia. El formulario guarda una respuesta por grupo y oculta los datos privados al volver a abrir el enlace. La ubicación integrada usa la dirección del salón. La ruta Cómo llegar usa el enlace proporcionado.

npm test prueba el controlador con almacenamiento simulado. Vista_previa.html sirve para revisar la presentación general sin servidor. El mapa necesita internet.

## Mensajes y consultas
La asistencia se registra al pulsar Enviar en un enlace personal. WhatsApp abre un borrador para la familia. El invitado debe enviarlo. Las consultas de ¿Quieres la tuya? se guardan en Upstash desde la web desplegada. Pulsa Actualizar en administración para ver la pestaña lateral Consultas. La vista previa local solo abre WhatsApp para las consultas.
