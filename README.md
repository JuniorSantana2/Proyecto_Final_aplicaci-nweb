# Gestor Académico — ampliación del proyecto de medio ciclo

Registro de materias de Sistemas de Información. Se conservan las tres páginas y el recurso del trabajo anterior; se añade Express, CRUD REST, estado académico, búsqueda/filtros, resumen y PWA.

## Ejecutar
1. Abrir esta carpeta (contiene package.json) en Visual Studio Code.
2. En PowerShell: `npm.cmd install` (en otras terminales: `npm install`).
3. `node server.js`
4. Abrir http://localhost:3000.

## API
GET /api/materias; GET /api/materias/:id; POST /api/materias; PUT /api/materias/:id; DELETE /api/materias/:id.
Ejemplo de cuerpo POST/PUT: {"nombre":"Base de Datos","nivel":"Cuarto","creditos":4,"docente":"Ana Pérez","estado":"En curso"}
Estado: Pendiente, En curso o Aprobada. Si se omite, se asigna Pendiente. Los datos se administran en data/materias.json (generado automáticamente).

## PWA
En Chrome o Edge, visitar la aplicación en localhost, esperar que cargue y usar el botón Instalar aplicación si el navegador lo ofrece, o el menú del navegador. Luego consultar Mis materias con el servidor activo para guardar una copia local. Sin red/servidor, recargar la página: se mantendrá la interfaz y la última consulta. No se sincronizan escrituras offline; registrar, editar y eliminar requieren servidor. En otros dispositivos se necesita HTTPS para habilitar el service worker. No se incluye node_modules ni datos de prueba.
