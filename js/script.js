document.addEventListener('DOMContentLoaded', () => {
  
    const formularioLibro = document.getElementById('form-libro');
    const btnGuardar = document.getElementById('btn-guardar-unico');
    const grillaLibros = document.getElementById('book-grid');
    const btnModoEditar = document.getElementById('edit-mode-btn');
    const btnModoEliminar = document.getElementById('clear-all-btn');

  
    let biblioteca = JSON.parse(localStorage.getItem('biblioteca_personal')) || [];
    let modoEliminarActivo = false;
    let modoEditarActivo = false;

  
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

    const formatearFecha = (cadenaFecha) => {
        if (!cadenaFecha) return 'N/A';
        const partes = cadenaFecha.split('-');
        if (partes.length !== 3) return cadenaFecha;
      
        return `${partes[2]}/${partes[1]}/${partes[0]}`; 
    };

  
    const registrarNuevoLibro = () => {
        const inputTitulo = document.getElementById('tituloLibro');
        const inputAutor = document.getElementById('autorLibro');
        const inputFecha = document.getElementById('publicacionLibro');

        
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

        biblioteca.unshift(nuevoLibro);
        localStorage.setItem('biblioteca_personal', JSON.stringify(biblioteca));
        
   
        modoEliminarActivo = false;
        modoEditarActivo = false;
        btnModoEliminar.classList.remove('modo-activo');
        btnModoEditar.classList.remove('modo-activo');

      
        renderizarLibros();
        if (formularioLibro) formularioLibro.reset();
    };

    if (btnGuardar) {
        btnGuardar.addEventListener('click', registrarNuevoLibro);
    }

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

    // cargar todos los datos
    renderizarLibros();
});
