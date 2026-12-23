function validarFormularioMateria(materia) {
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9 ]{3,60}$/.test(materia.nombre) ||
        !/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/.test(materia.nombre)) {
        return 'El nombre debe tener entre 3 y 60 caracteres y contener letras.';
    }
    if (!materia.nivel) return 'Seleccione un nivel.';
    if (!Number.isInteger(materia.creditos) || materia.creditos < 1 || materia.creditos > 20) {
        return 'Los créditos deben ser un número entero entre 1 y 20.';
    }
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ .]{3,60}$/.test(materia.docente) ||
        !/[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/.test(materia.docente)) {
        return 'Ingrese un nombre de docente válido (3 a 60 caracteres).';
    }
    return null;
}
