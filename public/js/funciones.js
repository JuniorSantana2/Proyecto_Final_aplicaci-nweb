const API = '/api/materias';

function mensaje(id, texto, error = false) {
    const elemento = document.getElementById(id);
    if (elemento) {
        elemento.textContent = texto;
        elemento.className = error ? 'mensaje error' : 'mensaje exito';
    }
}

// Función común para las peticiones de la API.
async function solicitar(ruta = '', opciones = {}) {
    let respuesta;
    try {
        respuesta = await fetch(API + ruta, opciones);
    } catch {
        throw new Error('No se pudo conectar con el servidor. Compruebe que esté iniciado.');
    }
    const contenido = await respuesta.json();
    if (!respuesta.ok) throw new Error(contenido.mensaje || 'Ocurrió un error.');
    return contenido;
}

document.addEventListener('DOMContentLoaded', async () => {
    const formulario = document.getElementById('formulario');
    if (formulario) {
        const id = new URLSearchParams(location.search).get('id');
        const guardar = document.getElementById('guardar');
        if (id !== null) {
            guardar.disabled = true;
            document.getElementById('tituloFormulario').textContent = 'Editar materia';
            guardar.textContent = 'Guardar cambios';
            document.getElementById('cancelar').hidden = false;
            try {
                const materia = await solicitar('/' + encodeURIComponent(id));
                for (const campo of ['nombre', 'nivel', 'creditos', 'docente', 'estado']) {
                    document.getElementById(campo).value = materia[campo] || (campo === 'estado' ? 'Pendiente' : '');
                }
                guardar.disabled = false;
            } catch (error) {
                mensaje('mensaje', error.message, true);
            }
        }
        formulario.addEventListener('submit', async evento => {
            evento.preventDefault();
            const materia = {
                nombre: document.getElementById('nombre').value.trim(),
                nivel: document.getElementById('nivel').value,
                creditos: Number(document.getElementById('creditos').value),
                docente: document.getElementById('docente').value.trim(),
                estado: document.getElementById('estado').value
            };
            const error = validarFormularioMateria(materia);
            if (error) return mensaje('mensaje', error, true);
            guardar.disabled = true;
            try {
                const resultado = await solicitar(id === null ? '' : '/' + encodeURIComponent(id), {
                    method: id === null ? 'POST' : 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(materia)
                });
                mensaje('mensaje', id === null
                    ? 'Materia registrada correctamente: ' + resultado.codigo
                    : 'Materia actualizada correctamente: ' + resultado.codigo);
                if (id === null) formulario.reset();
                await cargarMaterias().catch(() => {});
            } catch (error) {
                mensaje('mensaje', error.message, true);
            } finally {
                guardar.disabled = false;
            }
        });
    }
    if (document.getElementById('resumen')) await mostrarResumen();
    if (document.getElementById('tablaMaterias')) {
        await mostrarMaterias();
        document.getElementById('recargar').addEventListener('click', () => mostrarMaterias());
        for (const id of ['buscar', 'filtroNivel', 'filtroEstado']) {
            document.getElementById(id).addEventListener('input', dibujarTabla);
        }
    }
});

// La API es la fuente original; solo se conserva una copia de consulta.
let datosVista = [];
let copiaLocal = false;
const CLAVE = 'materias-ultima-consulta-v1';
async function cargarMaterias() {
    try {
        datosVista = await solicitar('', { cache: 'no-store' });
        copiaLocal = false;
        try { localStorage.setItem(CLAVE, JSON.stringify(datosVista)); } catch {}
    } catch (error) {
        copiaLocal = true;
        try { datosVista = JSON.parse(localStorage.getItem(CLAVE) || '[]'); }
        catch { datosVista = []; }
        throw error;
    }
}
async function mostrarResumen() {
    try { await cargarMaterias(); }
    catch { mensaje('mensajeResumen', 'Sin conexión al servidor. Se muestra la última consulta disponible.', true); }
    document.getElementById('total').textContent = datosVista.length;
    document.getElementById('creditosTotal').textContent = datosVista.reduce((s, m) => s + m.creditos, 0);
    document.getElementById('aprobadas').textContent = datosVista.filter(m => m.estado === 'Aprobada').length;
    const lista = document.getElementById('recientes');
    if (!datosVista.length) {
        const li = document.createElement('li');
        li.textContent = copiaLocal ? 'No hay una consulta disponible en este dispositivo.' : 'Todavía no hay materias. Registra la primera para comenzar.';
        lista.append(li);
    }
    else for (const materia of datosVista.slice(-4).reverse()) {
        const li = document.createElement('li');
        const nombre = document.createElement('strong');
        nombre.textContent = materia.nombre;
        const detalle = document.createElement('span');
        detalle.textContent = materia.nivel + ' · ' + materia.creditos + ' créditos · ' + (materia.estado || 'Pendiente');
        li.append(nombre, detalle);
        lista.append(li);
    }
}
async function mostrarMaterias(conservarMensaje = false) {
    try {
        await cargarMaterias();
        if (!conservarMensaje) mensaje('mensajeTabla', datosVista.length + ' materia(s) registrada(s).');
    } catch {
        mensaje('mensajeTabla', 'No se pudo conectar con el servidor. Consulta de la última copia; edición y eliminación deshabilitadas.', true);
    }
    dibujarTabla();
}
function dibujarTabla() {
    const tabla = document.getElementById('tablaMaterias');
    tabla.replaceChildren();
    const texto = document.getElementById('buscar').value.trim().toLowerCase();
    const nivel = document.getElementById('filtroNivel').value;
    const estado = document.getElementById('filtroEstado').value;
    const materias = datosVista.filter(m =>
        (m.nombre + ' ' + m.docente + ' ' + m.codigo).toLowerCase().includes(texto) &&
        (!nivel || m.nivel === nivel) && (!estado || (m.estado || 'Pendiente') === estado)
    );
    document.getElementById('resultados').textContent = materias.length + ' resultado(s)';
    if (!materias.length) {
        const celda = tabla.insertRow().insertCell(); celda.colSpan = 7;
        celda.textContent = 'No hay materias que mostrar.';
    }
    for (const materia of materias) {
        const fila = tabla.insertRow();
        for (const campo of ['codigo', 'nombre', 'nivel', 'creditos', 'docente']) {
            fila.insertCell().textContent = materia[campo];
        }
        const estadoCelda = fila.insertCell();
        const etiqueta = document.createElement('span');
        etiqueta.className = 'estado';
        etiqueta.textContent = materia.estado || 'Pendiente';
        estadoCelda.append(etiqueta);
        const acciones = fila.insertCell();
        acciones.className = 'acciones';
        if (copiaLocal) { acciones.textContent = 'Solo consulta'; continue; }
        const editar = document.createElement('a');
        editar.href = 'registro.html?id=' + encodeURIComponent(materia.id);
        editar.className = 'boton secundaria';
        editar.textContent = 'Editar';
        editar.setAttribute('aria-label', 'Editar ' + materia.codigo);
        const eliminar = document.createElement('button');
        eliminar.type = 'button'; eliminar.className = 'eliminar'; eliminar.textContent = 'Eliminar';
        eliminar.setAttribute('aria-label', 'Eliminar ' + materia.codigo);
        eliminar.addEventListener('click', async () => {
            if (!confirm('¿Eliminar la materia ' + materia.nombre + '?')) return;
            eliminar.disabled = true;
            try {
                const resultado = await solicitar('/' + materia.id, { method: 'DELETE' });
                mensaje('mensajeTabla', resultado.mensaje);
                await mostrarMaterias(true);
            } catch (error) {
                mensaje('mensajeTabla', error.message, true);
                eliminar.disabled = false;
            }
        });
        acciones.append(editar, eliminar);
    }
}
