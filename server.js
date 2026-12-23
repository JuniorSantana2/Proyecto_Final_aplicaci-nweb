const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const archivo = path.join(__dirname, 'data', 'materias.json');
const inicial = path.join(__dirname, 'data', 'estado-inicial.json');

app.use(express.json());
app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.use(express.static(path.join(__dirname, 'public')));

// Los registros se guardan en el servidor, no en localStorage.
if (!fs.existsSync(archivo)) fs.copyFileSync(inicial, archivo);
let datos = JSON.parse(fs.readFileSync(archivo, 'utf8'));
const niveles = ['Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto',
    'Sexto', 'Séptimo', 'Octavo'];

function guardarDatos(nuevosDatos) {
    const temporal = archivo + '.tmp';
    fs.writeFileSync(temporal, JSON.stringify(nuevosDatos, null, 2), 'utf8');
    fs.renameSync(temporal, archivo);
    datos = nuevosDatos;
}

function validarMateria(materia) {
    if (!materia || typeof materia !== 'object' || Array.isArray(materia)) {
        return 'Debe enviar los datos de una materia en formato JSON.';
    }
    if (typeof materia.nombre !== 'string' ||
        !/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9 ]{3,60}$/.test(materia.nombre.trim()) ||
        !/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/.test(materia.nombre)) {
        return 'El nombre debe tener entre 3 y 60 caracteres y contener letras.';
    }
    if (!niveles.includes(materia.nivel)) return 'Seleccione un nivel válido.';
    if (!Number.isInteger(materia.creditos) || materia.creditos < 1 || materia.creditos > 20) {
        return 'Los créditos deben ser un número entero entre 1 y 20.';
    }
    if (typeof materia.docente !== 'string' ||
        !/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ .]{3,60}$/.test(materia.docente.trim()) ||
        !/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/.test(materia.docente)) {
        return 'El docente debe contener letras y tener entre 3 y 60 caracteres.';
    }
    if (materia.estado !== undefined && !['Pendiente', 'En curso', 'Aprobada'].includes(materia.estado)) return 'Seleccione un estado válido.';
    return null;
}

function campos(materia) {
    return {
        nombre: materia.nombre.trim(),
        nivel: materia.nivel,
        creditos: materia.creditos,
        docente: materia.docente.trim(),
        estado: materia.estado || "Pendiente"
    };
}

function obtenerId(req, res, next) {
    const id = Number(req.params.id);
    if (!/^\d+$/.test(req.params.id) || !Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({ mensaje: 'ID inválido.' });
    }
    req.materiaId = id;
    next();
}

// GET: listar todas las materias.
app.get('/api/materias', (req, res) => {
    res.status(200).json(datos.materias);
});

// GET: consultar una materia.
app.get('/api/materias/:id', obtenerId, (req, res) => {
    const materia = datos.materias.find(m => m.id === req.materiaId);
    if (!materia) return res.status(404).json({ mensaje: 'Materia no encontrada.' });
    res.status(200).json(materia);
});

// POST: registrar una materia.
app.post('/api/materias', (req, res) => {
    const error = validarMateria(req.body);
    if (error) return res.status(400).json({ mensaje: error });
    const id = datos.siguienteId;
    const materia = { id, codigo: 'MAT-' + String(id).padStart(3, '0'), ...campos(req.body) };
    guardarDatos({ siguienteId: id + 1, materias: [...datos.materias, materia] });
    res.location('/api/materias/' + id).status(201).json(materia);
});

// PUT: actualizar una materia y conservar su código.
app.put('/api/materias/:id', obtenerId, (req, res) => {
    const anterior = datos.materias.find(m => m.id === req.materiaId);
    if (!anterior) return res.status(404).json({ mensaje: 'Materia no encontrada.' });
    const error = validarMateria(req.body);
    if (error) return res.status(400).json({ mensaje: error });
    const actualizada = { id: anterior.id, codigo: anterior.codigo, ...campos(req.body) };
    guardarDatos({ ...datos, materias: datos.materias.map(m => m.id === anterior.id ? actualizada : m) });
    res.status(200).json(actualizada);
});

// DELETE: eliminar una materia.
app.delete('/api/materias/:id', obtenerId, (req, res) => {
    if (!datos.materias.some(m => m.id === req.materiaId)) {
        return res.status(404).json({ mensaje: 'Materia no encontrada.' });
    }
    guardarDatos({ ...datos, materias: datos.materias.filter(m => m.id !== req.materiaId) });
    res.status(200).json({ mensaje: 'Materia eliminada correctamente.' });
});

app.use('/api', (req, res) => res.status(404).json({ mensaje: 'Ruta no encontrada.' }));
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ mensaje: 'Formato JSON inválido.' });
    }
    console.error(err);
    res.status(500).json({ mensaje: 'Error interno del servidor.' });
});

app.listen(PORT, () => console.log('Servidor disponible en http://localhost:' + PORT));
