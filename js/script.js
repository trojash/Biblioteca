document.addEventListener('DOMContentLoaded', () => {
    // DOM Element Selectors mapping to your layout IDs
    const formularioLibro = document.getElementById('form-libro');
    const btnGuardar = document.getElementById('btn-guardar-unico');
    const grillaLibros = document.getElementById('book-grid');
    const btnModoEditar = document.getElementById('edit-mode-btn');
    const btnModoEliminar = document.getElementById('clear-all-btn');

    // Retrieve browser memory array or assign default fallback
    let biblioteca = JSON.parse(localStorage.getItem('biblioteca_personal')) || [];
    let modoEliminarActivo = false;
    let modoEditarActivo = false;

    // --- 1. RENDER FUNCTION ---
    const renderizarLibros = () => {
        grillaLibros.innerHTML = ''; 

        if (biblioteca.length === 0) {
            grillaLibros.innerHTML = `<p class="sin-libros">No hay libros registrados en tu biblioteca.</p>`;
            return;
        }

        biblioteca.forEach((libro) => {
            const tarjeta = document.createElement('div');
            tarjeta.className = 'book-card';
            
            if (modoEliminarActivo) tarjeta.classList.add('modo-eliminar-listo');
            if (modoEditarActivo) tarjeta.classList.add('modo-editar-listo');

            tarjeta.innerHTML = `
                <div class="card-body">
                    <h3 class="book-title" data-campo="titulo">${libro.titulo}</h3>
                    <p class="book-author"><strong>Autor:</strong> <span data-campo="autor">${libro.autor}</span></p>
                    <p class="book-date"><strong>Publicación:</strong> <span data-campo="fecha">${formatearFecha(libro.fecha)}</span></p>
                </div>
                ${modoEliminarActivo ? `<button class="btn-eliminar-tarjeta" data-id="${libro.id}">❌ Eliminar</button>` : ''}
                ${modoEditarActivo ? `<button class="btn-guardar-tarjeta" data-id="${libro.id}">💾 Guardar</button>` : ''}
            `;
            
            grillaLibros.appendChild(tarjeta);
        });
    };

    // FIXED: Correct array indexing that was causing the code execution to crash
    const formatearFecha = (cadenaFecha) => {
        if (!cadenaFecha) return 'N/A';
        const partes = cadenaFecha.split('-'); // Splits standard HTML input: YYYY-MM-DD
        if (partes.length !== 3) return cadenaFecha;
        // Correct array mapping index positions: [2] is Day, [1] is Month, [0] is Year
        return `${partes[2]}/${partes[1]}/${partes[0]}`; 
    };

    // --- 2. REGISTRATION FUNCTION ---
    const registrarNuevoLibro = () => {
        const inputTitulo = document.getElementById('tituloLibro');
        const inputAutor = document.getElementById('autorLibro');
        const inputFecha = document.getElementById('publicacionLibro');

        // Verify that fields contain data before running storage operations
        if (!inputTitulo.value.trim() || !inputAutor.value.trim() || !inputFecha.value) {
            alert('Por favor, rellene todos los campos antes de guardar el registro.');
            return;
        }

        const nuevoLibro = {
            id: Date.now().toString(),
            titulo: inputTitulo.value.trim(),
            autor: inputAutor.value.trim(),
            fecha: inputFecha.value
        };

        // Prepend object to array index stack
        biblioteca.unshift(nuevoLibro);
        localStorage.setItem('biblioteca_personal', JSON.stringify(biblioteca));
        
        // Reset functional modification modes back to default safe status
        modoEliminarActivo = false;
        modoEditarActivo = false;
        btnModoEliminar.classList.remove('modo-activo');
        btnModoEditar.classList.remove('modo-activo');

        // Redraw current dashboard updates and wipe form state values
        renderizarLibros();
        if (formularioLibro) formularioLibro.reset();
    };

    // Safe handler to hook event click to the target button element
    if (btnGuardar) {
        btnGuardar.addEventListener('click', registrarNuevoLibro);
    }

    // --- 3. MODE CONTROLS AND INTERACTIONS ---
    if (btnModoEliminar) {
        btnModoEliminar.addEventListener('click', () => {
            modoEliminarActivo = !modoEliminarActivo;
            modoEditarActivo = false;
            btnModoEliminar.classList.toggle('modo-activo', modoEliminarActivo);
            btnModoEditar.classList.remove('modo-activo');
            renderizarLibros();
        });
    }

    if (btnModoEditar) {
        btnModoEditar.addEventListener('click', () => {
            modoEditarActivo = !modoEditarActivo;
            modoEliminarActivo = false;
            btnModoEditar.classList.toggle('modo-activo', modoEditarActivo);
            btnModoEliminar.classList.remove('modo-activo');
            renderizarLibros();
            
            if (modoEditarActivo) {
                document.querySelectorAll('.book-title, [data-campo="autor"]').forEach(elemento => {
                    elemento.contentEditable = "true";
                });
            }
        });
    }

    // Dynamic inside-card operations (Event delegation layout hook)
    grillaLibros.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-eliminar-tarjeta')) {
            const idTarget = e.target.getAttribute('data-id');
            biblioteca = biblioteca.filter(libro => libro.id !== idTarget);
            localStorage.setItem('biblioteca_personal', JSON.stringify(biblioteca));
            renderizarLibros();
        }

        if (e.target.classList.contains('btn-guardar-tarjeta')) {
            const idTarget = e.target.getAttribute('data-id');
            const tarjeta = e.target.closest('.book-card');
            
            const tituloActualizado = tarjeta.querySelector('.book-title').innerText.trim();
            const autorActualizado = tarjeta.querySelector('[data-campo="autor"]').innerText.trim();

            const indiceLibro = biblioteca.findIndex(libro => libro.id === idTarget);
            if (indiceLibro !== -1) {
                biblioteca[indiceLibro].titulo = tituloActualizado;
                biblioteca[indiceLibro].autor = autorActualizado;
                localStorage.setItem('biblioteca_personal', JSON.stringify(biblioteca));
                
                e.target.innerText = "✔️ ¡Guardado!";
                e.target.style.backgroundColor = "#10b981";
                setTimeout(() => { renderizarLibros(); }, 800);
            }
        }
    });

    // Forced initial view render on web app document load
    renderizarLibros();
});
