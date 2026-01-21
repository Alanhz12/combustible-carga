// Variables globales
let vales = [];
let vehiculos = [];
let chacras = [];
let conductores = [];
let currentSection = 'inicio';

// Inicializar la aplicación cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    // Cargar datos iniciales
    cargarDatosIniciales();
    
    // Configurar eventos
    configurarEventos();
    
    // Actualizar estadísticas
    actualizarEstadisticas();
    
    // Mostrar fecha actual
    mostrarFechaActual();
    
    // Mostrar sección inicial
    mostrarSeccion('inicio');
    
    // Establecer fecha actual en formulario
    document.getElementById('fecha').value = new Date().toISOString().split('T')[0];
});

// Función para cargar datos iniciales
function cargarDatosIniciales() {
    // Cargar datos desde localStorage o datos de ejemplo
    vales = JSON.parse(localStorage.getItem('valesSanFormerio')) || datosEjemplo.vales;
    vehiculos = JSON.parse(localStorage.getItem('vehiculosSanFormerio')) || datosEjemplo.vehiculos;
    chacras = JSON.parse(localStorage.getItem('chacrasSanFormerio')) || datosEjemplo.chacras;
    conductores = JSON.parse(localStorage.getItem('conductoresSanFormerio')) || datosEjemplo.conductores;
    
    // Llenar selects del formulario
    llenarSelectVehiculos();
    llenarSelectChacras();
    llenarSelectConductores();
    
    // Cargar tablas
    cargarTablaVales();
    cargarTablaVehiculos();
    cargarTablaChacras();
    cargarTablaConductores();
    
    // Configurar gráfico
    configurarGrafico();
}

// Función para configurar eventos
function configurarEventos() {
    // Eventos de navegación
    document.querySelectorAll('.navbar-menu a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = this.getAttribute('href').substring(1);
            mostrarSeccion(target);
            
            // Actualizar menú activo
            document.querySelectorAll('.navbar-menu li').forEach(li => {
                li.classList.remove('active');
            });
            this.parentElement.classList.add('active');
        });
    });
    
    // Evento para toggle del navbar en móviles
    document.getElementById('navbarToggle').addEventListener('click', function() {
        document.querySelector('.navbar').classList.toggle('active');
    });
    
    // Evento para cambiar destino en formulario
    document.getElementById('destino').addEventListener('change', function() {
        const destino = this.value;
        const vehiculoGroup = document.getElementById('vehiculoGroup');
        const chacraGroup = document.getElementById('chacraGroup');
        
        if (destino === 'vehiculo') {
            vehiculoGroup.style.display = 'block';
            chacraGroup.style.display = 'none';
            document.getElementById('vehiculo').required = true;
            document.getElementById('chacra').required = false;
        } else if (destino === 'chacra') {
            vehiculoGroup.style.display = 'none';
            chacraGroup.style.display = 'block';
            document.getElementById('vehiculo').required = false;
            document.getElementById('chacra').required = true;
        } else {
            vehiculoGroup.style.display = 'none';
            chacraGroup.style.display = 'none';
            document.getElementById('vehiculo').required = false;
            document.getElementById('chacra').required = false;
        }
    });
    
    // Evento para formulario de vale
    document.getElementById('valeForm').addEventListener('submit', function(e) {
        e.preventDefault();
        guardarEImprimirVale();
    });
    
    // Evento para aplicar filtros
    document.getElementById('applyFilters').addEventListener('click', function() {
        aplicarFiltros();
    });
    
    // Evento para limpiar filtros
    document.getElementById('clearFilters').addEventListener('click', function() {
        limpiarFiltros();
    });
    
    // Evento para exportar tabla a Excel
    document.getElementById('exportTableBtn').addEventListener('click', function() {
        exportarTablaExcel();
    });
    
    // Evento para imprimir tabla
    document.getElementById('printTableBtn').addEventListener('click', function() {
        imprimirTabla();
    });
    
    // Evento para generar reporte
    document.getElementById('generateReport').addEventListener('click', function() {
        generarReporte();
    });
    
    // Evento para exportar reporte
    document.getElementById('exportReport').addEventListener('click', function() {
        exportarReporteExcel();
    });
    
    // Evento para agregar vehículo
    document.getElementById('addVehicleBtn').addEventListener('click', function() {
        mostrarModal('vehicleModal');
        document.getElementById('modalVehicleTitle').textContent = 'Agregar Vehículo';
        document.getElementById('vehicleForm').reset();
        delete document.getElementById('vehicleForm').dataset.editId;
    });
    
    // Evento para editar vehículo
    document.getElementById('editVehicleBtn').addEventListener('click', function() {
        const selected = document.querySelector('.vehicle-checkbox:checked');
        if (selected) {
            const vehiculoId = selected.dataset.id;
            const vehiculo = vehiculos.find(v => v.id === vehiculoId);
            if (vehiculo) {
                mostrarModal('vehicleModal');
                document.getElementById('modalVehicleTitle').textContent = 'Editar Vehículo';
                document.getElementById('vehiclePatente').value = vehiculo.patente;
                document.getElementById('vehicleMarca').value = vehiculo.marca;
                document.getElementById('vehicleTipo').value = vehiculo.tipo;
                document.getElementById('vehicleCombustible').value = vehiculo.combustible;
                document.getElementById('vehicleConsumo').value = vehiculo.consumo || '';
                document.getElementById('vehicleForm').dataset.editId = vehiculoId;
            }
        }
    });
    
    // Evento para eliminar vehículo
    document.getElementById('deleteVehicleBtn').addEventListener('click', function() {
        const selected = document.querySelectorAll('.vehicle-checkbox:checked');
        if (selected.length > 0) {
            if (confirm(`¿Está seguro de eliminar ${selected.length} vehículo(s)?`)) {
                selected.forEach(checkbox => {
                    const index = vehiculos.findIndex(v => v.id === checkbox.dataset.id);
                    if (index !== -1) {
                        vehiculos.splice(index, 1);
                    }
                });
                guardarEnLocalStorage();
                cargarTablaVehiculos();
                llenarSelectVehiculos();
                actualizarEstadisticas();
            }
        }
    });
    
    // Evento para guardar vehículo
    document.getElementById('saveVehicleBtn').addEventListener('click', function() {
        guardarVehiculo();
    });
    
    // Evento para cancelar modal de vehículo
    document.getElementById('cancelVehicleBtn').addEventListener('click', function() {
        cerrarModal('vehicleModal');
    });
    
    // Evento para agregar chacra
    document.getElementById('addChacraBtn').addEventListener('click', function() {
        mostrarModal('chacraModal');
        document.getElementById('modalChacraTitle').textContent = 'Agregar Chacra';
        document.getElementById('chacraForm').reset();
        delete document.getElementById('chacraForm').dataset.editId;
    });
    
    // Evento para editar chacra
    document.getElementById('editChacraBtn').addEventListener('click', function() {
        const selected = document.querySelector('.chacra-checkbox:checked');
        if (selected) {
            const chacraId = selected.dataset.id;
            const chacra = chacras.find(c => c.id === chacraId);
            if (chacra) {
                mostrarModal('chacraModal');
                document.getElementById('modalChacraTitle').textContent = 'Editar Chacra';
                document.getElementById('chacraNombre').value = chacra.nombre;
                document.getElementById('chacraUbicacion').value = chacra.ubicacion;
                document.getElementById('chacraResponsable').value = chacra.responsable;
                document.getElementById('chacraForm').dataset.editId = chacraId;
            }
        }
    });
    
    // Evento para eliminar chacra
    document.getElementById('deleteChacraBtn').addEventListener('click', function() {
        const selected = document.querySelectorAll('.chacra-checkbox:checked');
        if (selected.length > 0) {
            if (confirm(`¿Está seguro de eliminar ${selected.length} chacra(s)?`)) {
                selected.forEach(checkbox => {
                    const index = chacras.findIndex(c => c.id === checkbox.dataset.id);
                    if (index !== -1) {
                        chacras.splice(index, 1);
                    }
                });
                guardarEnLocalStorage();
                cargarTablaChacras();
                llenarSelectChacras();
                actualizarEstadisticas();
            }
        }
    });
    
    // Evento para guardar chacra
    document.getElementById('saveChacraBtn').addEventListener('click', function() {
        guardarChacra();
    });
    
    // Evento para cancelar modal de chacra
    document.getElementById('cancelChacraBtn').addEventListener('click', function() {
        cerrarModal('chacraModal');
    });
    
    // Evento para agregar conductor
    document.getElementById('addConductorBtn').addEventListener('click', function() {
        mostrarModal('conductorModal');
        document.getElementById('modalConductorTitle').textContent = 'Agregar Conductor';
        document.getElementById('conductorForm').reset();
        delete document.getElementById('conductorForm').dataset.editId;
    });
    
    // Evento para editar conductor
    document.getElementById('editConductorBtn').addEventListener('click', function() {
        const selected = document.querySelector('.conductor-checkbox:checked');
        if (selected) {
            const conductorId = selected.dataset.id;
            const conductor = conductores.find(c => c.id === conductorId);
            if (conductor) {
                mostrarModal('conductorModal');
                document.getElementById('modalConductorTitle').textContent = 'Editar Conductor';
                document.getElementById('conductorNombre').value = conductor.nombre;
                document.getElementById('conductorDNI').value = conductor.dni;
                document.getElementById('conductorLicencia').value = conductor.licencia;
                document.getElementById('conductorTelefono').value = conductor.telefono || '';
                document.getElementById('conductorForm').dataset.editId = conductorId;
            }
        }
    });
    
    // Evento para eliminar conductor
    document.getElementById('deleteConductorBtn').addEventListener('click', function() {
        const selected = document.querySelectorAll('.conductor-checkbox:checked');
        if (selected.length > 0) {
            if (confirm(`¿Está seguro de eliminar ${selected.length} conductor(es)?`)) {
                selected.forEach(checkbox => {
                    const index = conductores.findIndex(c => c.id === checkbox.dataset.id);
                    if (index !== -1) {
                        conductores.splice(index, 1);
                    }
                });
                guardarEnLocalStorage();
                cargarTablaConductores();
                llenarSelectConductores();
                actualizarEstadisticas();
            }
        }
    });
    
    // Evento para guardar conductor
    document.getElementById('saveConductorBtn').addEventListener('click', function() {
        guardarConductor();
    });
    
    // Evento para cancelar modal de conductor
    document.getElementById('cancelConductorBtn').addEventListener('click', function() {
        cerrarModal('conductorModal');
    });
    
    // Evento para cerrar modales
    document.querySelectorAll('.modal-close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            cerrarModal(modal.id);
        });
    });
    
    // Evento para cerrar sesión
    document.getElementById('logoutBtn').addEventListener('click', function() {
        alert('Función de cierre de sesión implementada en producción');
    });
    
    // Evento para imprimir
    document.getElementById('printBtn').addEventListener('click', function() {
        imprimirSeccionActual();
    });
    
    // Evento para exportar a Excel
    document.getElementById('exportBtn').addEventListener('click', function() {
        exportarSeccionActualExcel();
    });
    
    // Evento para respaldar datos
    document.getElementById('backupDataBtn').addEventListener('click', function() {
        respaldarDatos();
    });
    
    // Evento para restaurar datos
    document.getElementById('restoreDataBtn').addEventListener('click', function() {
        restaurarDatos();
    });
    
    // Evento para eliminar todos los datos
    document.getElementById('clearAllDataBtn').addEventListener('click', function() {
        if (confirm('¿Está seguro de eliminar TODOS los datos? Esta acción no se puede deshacer.')) {
            eliminarTodosLosDatos();
        }
    });
    
    // Evento para guardar configuración de impresión
    document.getElementById('savePrintConfigBtn').addEventListener('click', function() {
        guardarConfiguracionImpresion();
    });
        // Evento para vista previa
    document.getElementById('previewVale').addEventListener('click', function() {
        mostrarVistaPrevia();
    });
    
    // Evento para cerrar vista previa modal
    document.getElementById('closePreviewModal').addEventListener('click', function() {
        cerrarVistaPrevia();
    });
    
    document.getElementById('closePreviewBtn').addEventListener('click', function() {
        cerrarVistaPrevia();
    });
    
    // Evento para imprimir desde vista previa
    document.getElementById('printPreviewBtn').addEventListener('click', function() {
        imprimirDesdeVistaPrevia();
    });
    
    // Cerrar modal al hacer clic fuera
    document.getElementById('valePreviewModal').addEventListener('click', function(e) {
        if (e.target === this) {
            cerrarVistaPrevia();
        }
    });
}

// Función para mostrar sección
function mostrarSeccion(sectionId) {
    // Ocultar todas las secciones
    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Mostrar sección seleccionada
    document.getElementById(sectionId).classList.add('active');
    
    // Actualizar título de página
    const pageTitle = document.getElementById('pageTitle');
    const sectionTitles = {
        'inicio': 'Inicio',
        'nuevo-vale': 'Nuevo Vale',
        'vales': 'Vales',
        'reportes': 'Reportes',
        'vehiculos': 'Vehículos',
        'chacras': 'Chacras',
        'conductores': 'Conductores',
        'configuracion': 'Configuración'
    };
    
    pageTitle.textContent = sectionTitles[sectionId];
    currentSection = sectionId;
    
    // Cerrar navbar en móviles
    if (window.innerWidth < 992) {
        document.querySelector('.navbar').classList.remove('active');
    }
}

// Función para mostrar fecha actual
function mostrarFechaActual() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const fechaStr = now.toLocaleDateString('es-AR', options);
    document.getElementById('currentDate').textContent = fechaStr.charAt(0).toUpperCase() + fechaStr.slice(1);
    
    // Establecer año actual en el footer
    document.getElementById('currentYear').textContent = now.getFullYear();
}

// Función para llenar select de vehículos
function llenarSelectVehiculos() {
    const select = document.getElementById('vehiculo');
    select.innerHTML = '<option value="">Seleccione vehículo</option>';
    
    vehiculos.forEach(vehiculo => {
        const option = document.createElement('option');
        option.value = vehiculo.id;
        option.textContent = `${vehiculo.patente} - ${vehiculo.marca} (${vehiculo.tipo})`;
        select.appendChild(option);
    });
}

// Función para llenar select de chacras
function llenarSelectChacras() {
    const select = document.getElementById('chacra');
    select.innerHTML = '<option value="">Seleccione chacra</option>';
    
    chacras.forEach(chacra => {
        const option = document.createElement('option');
        option.value = chacra.id;
        option.textContent = chacra.nombre;
        select.appendChild(option);
    });
}

// Función para llenar select de conductores
function llenarSelectConductores() {
    const select = document.getElementById('conductor');
    select.innerHTML = '<option value="">Seleccione conductor</option>';
    
    conductores.forEach(conductor => {
        const option = document.createElement('option');
        option.value = conductor.id;
        option.textContent = conductor.nombre;
        select.appendChild(option);
    });
}

// Función para guardar e imprimir vale
function guardarEImprimirVale() {
    // Obtener valores del formulario
    const tipoCombustible = document.getElementById('tipoCombustible').value;
    const destino = document.getElementById('destino').value;
    const vehiculoId = document.getElementById('vehiculo').value;
    const chacraId = document.getElementById('chacra').value;
    const contenedor = document.getElementById('contenedor').value;
    const cantidad = parseFloat(document.getElementById('cantidad').value);
    const conductorId = document.getElementById('conductor').value;
    const fecha = document.getElementById('fecha').value;
    const observaciones = document.getElementById('observaciones').value;
    
    // Validar datos
    if (!tipoCombustible || !destino || !contenedor || !cantidad || !conductorId || !fecha) {
        alert('Por favor complete todos los campos obligatorios (*)');
        return;
    }
    
    if (destino === 'vehiculo' && !vehiculoId) {
        alert('Por favor seleccione un vehículo');
        return;
    }
    
    if (destino === 'chacra' && !chacraId) {
        alert('Por favor seleccione una chacra');
        return;
    }
    
    // Obtener información del conductor
    const conductor = conductores.find(c => c.id === conductorId);
    if (!conductor) {
        alert('Conductor no encontrado');
        return;
    }
    
    // Crear objeto vale
    const nuevoVale = {
        id: generarIdUnico(),
        tipoCombustible,
        destino,
        vehiculo: destino === 'vehiculo' ? vehiculoId : null,
        chacra: destino === 'chacra' ? chacraId : null,
        contenedor,
        cantidad,
        conductor: conductor.nombre,
        conductorId: conductor.id,
        fecha,
        observaciones,
        fechaRegistro: new Date().toISOString()
    };
    
    // Agregar a la lista de vales
    vales.unshift(nuevoVale);
    
    // Guardar en localStorage
    guardarEnLocalStorage();
    
    // Actualizar interfaz
    cargarTablaVales();
    actualizarEstadisticas();
    
    // Imprimir vale
    imprimirValeIndividual(nuevoVale.id);
    
    // Limpiar formulario
    document.getElementById('valeForm').reset();
    
    // Establecer fecha actual
    document.getElementById('fecha').value = new Date().toISOString().split('T')[0];
    
    // Ocultar grupos según destino por defecto
    document.getElementById('vehiculoGroup').style.display = 'none';
    document.getElementById('chacraGroup').style.display = 'none';
    
    // Mostrar mensaje de éxito
    alert(`Vale #${nuevoVale.id} guardado exitosamente`);
}
// Función para mostrar vista previa del vale en modal
function mostrarVistaPrevia() {
    // Obtener valores del formulario
    const tipoCombustible = document.getElementById('tipoCombustible').value;
    const destino = document.getElementById('destino').value;
    const vehiculoId = document.getElementById('vehiculo').value;
    const chacraId = document.getElementById('chacra').value;
    const contenedor = document.getElementById('contenedor').value;
    const cantidad = document.getElementById('cantidad').value;
    const conductorId = document.getElementById('conductor').value;
    const fecha = document.getElementById('fecha').value;
    const observaciones = document.getElementById('observaciones').value;
    
    // Validar datos mínimos
    if (!tipoCombustible || !destino || !contenedor || !cantidad || !conductorId || !fecha) {
        alert('Por favor complete todos los campos obligatorios para ver la vista previa');
        return;
    }
    
    if (destino === 'vehiculo' && !vehiculoId) {
        alert('Por favor seleccione un vehículo');
        return;
    }
    
    if (destino === 'chacra' && !chacraId) {
        alert('Por favor seleccione una chacra');
        return;
    }
    
    // Obtener información del conductor
    const conductor = conductores.find(c => c.id === conductorId);
    if (!conductor) {
        alert('Conductor no encontrado');
        return;
    }
    
    // Obtener información del destino
    let destinoInfo = '';
    let detalleDestino = '';
    if (destino === 'vehiculo' && vehiculoId) {
        const vehiculo = vehiculos.find(v => v.id === vehiculoId);
        if (vehiculo) {
            destinoInfo = vehiculo.patente;
            detalleDestino = `${vehiculo.marca} (${vehiculo.tipo})`;
        }
    } else if (destino === 'chacra' && chacraId) {
        const chacra = chacras.find(c => c.id === chacraId);
        if (chacra) {
            destinoInfo = chacra.nombre;
            detalleDestino = `Ubicación: ${chacra.ubicacion}`;
        }
    }
    
    // Generar número de vale simulado
    const numeroVale = 'PREVIEW';
    
    // Formatear fecha
    const fechaObj = new Date(fecha);
    const fechaFormateada = fechaObj.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
    
    // Generar HTML de vista previa
    const previewHTML = `
        <div class="vale-preview-mini">
            <div class="vale-preview-header">
                <div class="preview-logo">
                    <div class="preview-logo-icon">
                        <i class="fas fa-gas-pump"></i>
                    </div>
                    <div class="preview-logo-text">
                        <h4>SAN FORMERIO</h4>
                        <p>Sistema de Control de Combustible</p>
                    </div>
                </div>
                
                <div class="preview-vale-id">
                    <div class="label">VALE N°</div>
                    <div class="value">${numeroVale}</div>
                </div>
            </div>
            
            <div class="preview-title">
                <h3>VALE DE COMBUSTIBLE</h3>
                <div class="preview-title-line"></div>
            </div>
            
            <div class="preview-info-grid">
                <div class="preview-info-column">
                    <div class="preview-info-item">
                        <span class="preview-info-label">DESTINO</span>
                        <span class="preview-info-value">${destino === 'vehiculo' ? 'VEHÍCULO' : 'CHACRA'}</span>
                    </div>
                    <div class="preview-info-item">
                        <span class="preview-info-label">${destino === 'vehiculo' ? 'VEHÍCULO' : 'CHACRA'}</span>
                        <span class="preview-info-value">${destinoInfo}</span>
                    </div>
                    ${detalleDestino ? `
                    <div class="preview-info-item">
                        <span class="preview-info-label">DETALLE</span>
                        <span class="preview-info-value">${detalleDestino}</span>
                    </div>
                    ` : ''}
                </div>
                
                <div class="preview-info-column">
                    <div class="preview-info-item">
                        <span class="preview-info-label">TIPO COMBUSTIBLE</span>
                        <span class="preview-info-value">${tipoCombustible === 'nafta' ? 'NAFTA SUPER' : 
                                tipoCombustible === 'diesel' ? 'DIESEL' : 'GASOIL'}</span>
                    </div>
                    <div class="preview-info-item">
                        <span class="preview-info-label">CONTENEDOR</span>
                        <span class="preview-info-value">${contenedor === 'tanque' ? 'TANQUE' : 'BIDÓN'}</span>
                    </div>
                    <div class="preview-info-item">
                        <span class="preview-info-label">FECHA</span>
                        <span class="preview-info-value">${fechaFormateada}</span>
                    </div>
                </div>
            </div>
            
            <div class="preview-cantidad">
                <div class="preview-cantidad-label">CANTIDAD AUTORIZADA</div>
                <div class="preview-cantidad-valor">
                    <span>${cantidad}</span>
                    <span>LITROS</span>
                </div>
            </div>
            
            <div class="preview-conductor">
                <div class="preview-info-item">
                    <span class="preview-info-label">CONDUCTOR / RESPONSABLE</span>
                    <span class="preview-info-value">${conductor.nombre.toUpperCase()}</span>
                </div>
            </div>
            
            ${observaciones ? `
            <div class="preview-observaciones">
                <div class="preview-info-label">OBSERVACIONES</div>
                <div class="preview-info-value" style="font-weight: normal; margin-top: 5px;">${observaciones}</div>
            </div>
            ` : ''}
            
            <div class="preview-footer">
                <p>Esta es una vista previa. El vale real se generará al guardar.</p>
                <p>Vale #${numeroVale} - ${fechaFormateada}</p>
            </div>
        </div>
    `;
    
    // Insertar HTML en el contenedor
    document.getElementById('valePreviewContainer').innerHTML = previewHTML;
    
    // Mostrar modal
    document.getElementById('valePreviewModal').style.display = 'flex';
}

// Función para cerrar vista previa
function cerrarVistaPrevia() {
    document.getElementById('valePreviewModal').style.display = 'none';
}

// Función para imprimir desde vista previa
function imprimirDesdeVistaPrevia() {
    // Aquí podrías generar un vale temporal para imprimir
    // Por ahora, solo cerramos el modal y mostramos mensaje
    cerrarVistaPrevia();
    alert('Para imprimir un vale, debe guardarlo primero usando el botón "Guardar e Imprimir Vale"');
}
// Función para guardar en localStorage
function guardarEnLocalStorage() {
    localStorage.setItem('valesSanFormerio', JSON.stringify(vales));
    localStorage.setItem('vehiculosSanFormerio', JSON.stringify(vehiculos));
    localStorage.setItem('chacrasSanFormerio', JSON.stringify(chacras));
    localStorage.setItem('conductoresSanFormerio', JSON.stringify(conductores));
}

// Función para generar ID único
function generarIdUnico() {
    return 'V' + Date.now().toString().substring(7) + Math.floor(Math.random() * 1000);
}

// Función para formatear fecha
function formatearFecha(fechaStr) {
    const fecha = new Date(fechaStr);
    const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
    return fecha.toLocaleDateString('es-AR', options);
}

// Función para cargar tabla de vales
function cargarTablaVales(filtros = {}) {
    const tbody = document.getElementById('valesTableBody');
    tbody.innerHTML = '';
    
    // Filtrar vales si es necesario
    let valesFiltrados = [...vales];
    
    if (filtros.fecha === 'today') {
        const hoy = new Date().toISOString().split('T')[0];
        valesFiltrados = valesFiltrados.filter(v => v.fecha === hoy);
    } else if (filtros.fecha === 'week') {
        const unaSemanaAtras = new Date();
        unaSemanaAtras.setDate(unaSemanaAtras.getDate() - 7);
        valesFiltrados = valesFiltrados.filter(v => new Date(v.fecha) >= unaSemanaAtras);
    } else if (filtros.fecha === 'month') {
        const unMesAtras = new Date();
        unMesAtras.setMonth(unMesAtras.getMonth() - 1);
        valesFiltrados = valesFiltrados.filter(v => new Date(v.fecha) >= unMesAtras);
    }
    
    if (filtros.destino && filtros.destino !== 'all') {
        valesFiltrados = valesFiltrados.filter(v => v.destino === filtros.destino);
    }
    
    // Calcular totales
    let totalLitros = 0;
    
    // Agregar filas a la tabla
    valesFiltrados.forEach(vale => {
        totalLitros += vale.cantidad;
        
        const fila = document.createElement('tr');
        
        // Obtener información del destino
        let destinoInfo = '';
        if (vale.destino === 'vehiculo' && vale.vehiculo) {
            const vehiculo = vehiculos.find(v => v.id === vale.vehiculo);
            destinoInfo = vehiculo ? `${vehiculo.patente}` : 'Vehículo no encontrado';
        } else if (vale.destino === 'chacra' && vale.chacra) {
            const chacra = chacras.find(c => c.id === vale.chacra);
            destinoInfo = chacra ? chacra.nombre : 'Chacra no encontrada';
        }
        
        fila.innerHTML = `
            <td>${vale.id}</td>
            <td>${formatearFecha(vale.fecha)}</td>
            <td>${vale.destino === 'vehiculo' ? 'Vehículo: ' + destinoInfo : 'Chacra: ' + destinoInfo}</td>
            <td>${vale.tipoCombustible === 'nafta' ? 'Nafta Super' : 
                  vale.tipoCombustible === 'diesel' ? 'Diesel' : 'Gasoil'}</td>
            <td>${vale.cantidad.toFixed(1)} L</td>
            <td>${vale.conductor}</td>
            <td>
                <button class="btn-small btn-outline" onclick="verDetalleVale('${vale.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn-small btn-outline" onclick="imprimirValeIndividual('${vale.id}')">
                    <i class="fas fa-print"></i>
                </button>
            </td>
        `;
        
        tbody.appendChild(fila);
    });
    
    // Actualizar totales
    document.getElementById('totalLitrosTable').textContent = `${totalLitros.toFixed(1)} L`;
}

// Función para aplicar filtros
function aplicarFiltros() {
    const filtroFecha = document.getElementById('filterFecha').value;
    const filtroDestino = document.getElementById('filterDestino').value;
    
    const filtros = {
        fecha: filtroFecha,
        destino: filtroDestino
    };
    
    cargarTablaVales(filtros);
}

// Función para limpiar filtros
function limpiarFiltros() {
    document.getElementById('filterFecha').value = 'all';
    document.getElementById('filterDestino').value = 'all';
    cargarTablaVales();
}

// Función para exportar tabla a Excel
// Función para exportar tabla a Excel con formato profesional
function exportarTablaExcel() {
    // Crear libro de trabajo
    const wb = XLSX.utils.book_new();
    
    // Crear hoja de datos
    const wsData = [];
    
    // Encabezado profesional con estilo
    wsData.push(["SAN FORMERIO - SISTEMA DE CONTROL DE COMBUSTIBLE"]);
    wsData.push(["Reporte de Vales de Combustible"]);
    wsData.push([`Fecha de generación: ${new Date().toLocaleDateString('es-AR')}`]);
    wsData.push([]); // Línea en blanco
    
    // Encabezados de la tabla
    wsData.push([
        "ID VALE", 
        "FECHA", 
        "DESTINO", 
        "TIPO COMBUSTIBLE", 
        "CANTIDAD (L)", 
        "CONDUCTOR", 
        "OBSERVACIONES"
    ]);
    
    // Agregar datos de vales
    vales.forEach(vale => {
        // Obtener información del destino
        let destinoInfo = '';
        if (vale.destino === 'vehiculo' && vale.vehiculo) {
            const vehiculo = vehiculos.find(v => v.id === vale.vehiculo);
            destinoInfo = vehiculo ? `Vehículo: ${vehiculo.patente} - ${vehiculo.marca}` : 'Vehículo no encontrado';
        } else if (vale.destino === 'chacra' && vale.chacra) {
            const chacra = chacras.find(c => c.id === vale.chacra);
            destinoInfo = chacra ? `Chacra: ${chacra.nombre}` : 'Chacra no encontrada';
        }
        
        wsData.push([
            vale.id,
            formatearFecha(vale.fecha),
            destinoInfo,
            vale.tipoCombustible === 'nafta' ? 'Nafta Super' : 
            vale.tipoCombustible === 'diesel' ? 'Diesel' : 'Gasoil',
            vale.cantidad,
            vale.conductor,
            vale.observaciones || ''
        ]);
    });
    
    // Agregar línea en blanco y totales
    wsData.push([]);
    
    // Calcular totales
    const totalLitros = vales.reduce((sum, vale) => sum + vale.cantidad, 0);
    const totalVales = vales.length;
    
    wsData.push(["RESUMEN DEL REPORTE"]);
    wsData.push(["Total de Vales:", totalVales]);
    wsData.push(["Total de Litros:", totalLitros.toFixed(1) + " L"]);
    wsData.push(["Promedio por Vale:", (totalLitros / totalVales).toFixed(1) + " L"]);
    
    // Crear hoja de trabajo
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    
    // Aplicar estilos y formato (ajustando anchos de columna)
    const wscols = [
        {wch: 12}, // ID VALE
        {wch: 12}, // FECHA
        {wch: 30}, // DESTINO
        {wch: 15}, // TIPO COMBUSTIBLE
        {wch: 12}, // CANTIDAD
        {wch: 20}, // CONDUCTOR
        {wch: 40}  // OBSERVACIONES
    ];
    ws['!cols'] = wscols;
    
    // Agregar la hoja al libro
    XLSX.utils.book_append_sheet(wb, ws, "Vales de Combustible");
    
    // Agregar hoja de resumen
    crearHojaResumen(wb);
    
    // Generar archivo
    const fecha = new Date().toISOString().slice(0,10).replace(/-/g, '');
    XLSX.writeFile(wb, `Reporte_Vales_Combustible_${fecha}.xlsx`);
}

// Función para crear hoja de resumen
function crearHojaResumen(wb) {
    const resumenData = [];
    
    // Título
    resumenData.push(["RESUMEN ESTADÍSTICO - CONSUMO DE COMBUSTIBLE"]);
    resumenData.push([`Período: ${new Date().toLocaleDateString('es-AR')}`]);
    resumenData.push([]);
    
    // Resumen por tipo de combustible
    resumenData.push(["CONSUMO POR TIPO DE COMBUSTIBLE"]);
    resumenData.push(["Tipo Combustible", "Total Litros", "Cantidad Vales", "Promedio por Vale"]);
    
    const consumoPorTipo = {};
    vales.forEach(vale => {
        if (!consumoPorTipo[vale.tipoCombustible]) {
            consumoPorTipo[vale.tipoCombustible] = {
                total: 0,
                cantidad: 0
            };
        }
        consumoPorTipo[vale.tipoCombustible].total += vale.cantidad;
        consumoPorTipo[vale.tipoCombustible].cantidad++;
    });
    
    Object.keys(consumoPorTipo).forEach(tipo => {
        const tipoNombre = tipo === 'nafta' ? 'Nafta Super' : 
                          tipo === 'diesel' ? 'Diesel' : 'Gasoil';
        const data = consumoPorTipo[tipo];
        resumenData.push([
            tipoNombre,
            data.total.toFixed(1) + " L",
            data.cantidad,
            (data.total / data.cantidad).toFixed(1) + " L"
        ]);
    });
    
    resumenData.push([]);
    
    // Resumen por destino
    resumenData.push(["CONSUMO POR DESTINO"]);
    resumenData.push(["Destino", "Total Litros", "Cantidad Vales"]);
    
    const consumoPorDestino = {vehiculo: {total: 0, cantidad: 0}, chacra: {total: 0, cantidad: 0}};
    vales.forEach(vale => {
        consumoPorDestino[vale.destino].total += vale.cantidad;
        consumoPorDestino[vale.destino].cantidad++;
    });
    
    resumenData.push([
        "Vehículos",
        consumoPorDestino.vehiculo.total.toFixed(1) + " L",
        consumoPorDestino.vehiculo.cantidad
    ]);
    resumenData.push([
        "Chacras/Campos",
        consumoPorDestino.chacra.total.toFixed(1) + " L",
        consumoPorDestino.chacra.cantidad
    ]);
    
    resumenData.push([]);
    
    // Top 5 conductores
    resumenData.push(["TOP 5 CONDUCTORES CON MAYOR CONSUMO"]);
    resumenData.push(["Conductor", "Total Litros", "Cantidad Vales"]);
    
    const consumoPorConductor = {};
    vales.forEach(vale => {
        if (!consumoPorConductor[vale.conductor]) {
            consumoPorConductor[vale.conductor] = {
                total: 0,
                cantidad: 0
            };
        }
        consumoPorConductor[vale.conductor].total += vale.cantidad;
        consumoPorConductor[vale.conductor].cantidad++;
    });
    
    // Ordenar y tomar top 5
    const topConductores = Object.keys(consumoPorConductor)
        .map(conductor => ({
            nombre: conductor,
            ...consumoPorConductor[conductor]
        }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 5);
    
    topConductores.forEach(conductor => {
        resumenData.push([
            conductor.nombre,
            conductor.total.toFixed(1) + " L",
            conductor.cantidad
        ]);
    });
    
    // Crear hoja de resumen
    const wsResumen = XLSX.utils.aoa_to_sheet(resumenData);
    
    // Ajustar anchos de columna
    wsResumen['!cols'] = [
        {wch: 30}, // Descripción
        {wch: 15}, // Total Litros
        {wch: 15}, // Cantidad
        {wch: 18}  // Promedio
    ];
    
    XLSX.utils.book_append_sheet(wb, wsResumen, "Resumen Estadístico");
}

// Función para imprimir tabla
function imprimirTabla() {
    const contenido = document.getElementById('valesTable').outerHTML;
    const ventanaImpresion = window.open('', '_blank');
    
    ventanaImpresion.document.write(`
        <html>
        <head>
            <title>Listado de Vales - San Formerio</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                h1 { color: #1a5f7a; text-align: center; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; }
                tr:nth-child(even) { background-color: #f9f9f9; }
                @media print {
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            <h1>San Formerio - Listado de Vales de Combustible</h1>
            <p>Fecha de generación: ${new Date().toLocaleDateString('es-AR')}</p>
            ${contenido}
            <div class="no-print" style="margin-top: 30px; text-align: center;">
                <button onclick="window.print()">Imprimir</button>
                <button onclick="window.close()">Cerrar</button>
            </div>
        </body>
        </html>
    `);
    
    ventanaImpresion.document.close();
}

// Función para ver detalle de vale
function verDetalleVale(id) {
    const vale = vales.find(v => v.id === id);
    if (!vale) return;
    
    // Obtener información del destino
    let destinoInfo = '';
    if (vale.destino === 'vehiculo' && vale.vehiculo) {
        const vehiculo = vehiculos.find(v => v.id === vale.vehiculo);
        destinoInfo = vehiculo ? `${vehiculo.patente} - ${vehiculo.marca}` : 'Vehículo no encontrado';
    } else if (vale.destino === 'chacra' && vale.chacra) {
        const chacra = chacras.find(c => c.id === vale.chacra);
        destinoInfo = chacra ? chacra.nombre : 'Chacra no encontrada';
    }
    
    // Mostrar detalles en un modal o alerta
    alert(`
        Detalles del Vale #${vale.id}
        -------------------------
        Fecha: ${formatearFecha(vale.fecha)}
        Destino: ${vale.destino === 'vehiculo' ? 'Vehículo' : 'Chacra/Campo'}
        ${vale.destino === 'vehiculo' ? 'Vehículo:' : 'Chacra:'} ${destinoInfo}
        Tipo Combustible: ${vale.tipoCombustible === 'nafta' ? 'Nafta Super' : 'Diesel/Gasoil'}
        Contenedor: ${vale.contenedor === 'tanque' ? 'Tanque del Vehículo' : 'Bidón/Tambor'}
        Cantidad: ${vale.cantidad} L
        Conductor/Responsable: ${vale.conductor}
        ${vale.observaciones ? `Observaciones: ${vale.observaciones}` : ''}
    `);
}

// Función para imprimir vale individual
function imprimirValeIndividual(id) {
    const vale = vales.find(v => v.id === id);
    if (!vale) return;
    
    // Obtener información del destino
    let destinoInfo = '';
    let detalleDestino = '';
    if (vale.destino === 'vehiculo' && vale.vehiculo) {
        const vehiculo = vehiculos.find(v => v.id === vale.vehiculo);
        destinoInfo = vehiculo ? `Vehículo: ${vehiculo.patente}` : 'Vehículo no encontrado';
        detalleDestino = vehiculo ? `${vehiculo.marca} (${vehiculo.tipo})` : '';
    } else if (vale.destino === 'chacra' && vale.chacra) {
        const chacra = chacras.find(c => c.id === vale.chacra);
        destinoInfo = chacra ? `Chacra: ${chacra.nombre}` : 'Chacra no encontrada';
        detalleDestino = chacra ? `Ubicación: ${chacra.ubicacion}` : '';
    }
    
    // Obtener configuración de impresión
    const printConfig = JSON.parse(localStorage.getItem('printConfigSanFormerio')) || {
        header: 'SAN FORMERIO - VALE DE COMBUSTIBLE AUTORIZADO',
        footer: 'Vale generado electrónicamente. Documento válido para retiro de combustible.'
    };
    
    // Generar fecha y hora formateadas
    const fechaVale = new Date(vale.fecha);
    const fechaFormateada = fechaVale.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
    
    const horaActual = new Date().toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Generar número de vale con formato
    const numeroVale = vale.id.replace('V', '').padStart(6, '0');
    
    // Generar código QR simulado (en producción usarías una librería QR)
    const qrCode = `SF-${vale.id}-${fechaVale.getFullYear()}${(fechaVale.getMonth()+1).toString().padStart(2, '0')}${fechaVale.getDate().toString().padStart(2, '0')}`;
    
    // Generar HTML del vale con diseño profesional
    const valeHTML = `
        <div class="vale-profesional">
            <!-- Encabezado con logo y detalles -->
            <div class="vale-header">
                <div class="logo-section">
                    <div class="logo-container">
                        <div class="logo-icon">
                            <i class="fas fa-gas-pump"></i>
                        </div>
                        <div class="logo-text">
                            <h1>SAN FORMERIO</h1>
                            <p>Sistema de Control de Combustible</p>
                        </div>
                    </div>
                </div>
                
                <div class="vale-info">
                    <div class="vale-id">
                        <span class="label">VALE N°</span>
                        <span class="value">${numeroVale}</span>
                    </div>
                    <div class="vale-fecha">
                        <span class="label">FECHA</span>
                        <span class="value">${fechaFormateada}</span>
                    </div>
                </div>
            </div>
            
            <!-- Título principal -->
            <div class="vale-title">
                <h2>VALE DE COMBUSTIBLE AUTORIZADO</h2>
                <div class="title-line"></div>
            </div>
            
            <!-- Sección de información -->
            <div class="vale-content">
                <!-- Información principal en dos columnas -->
                <div class="info-grid">
                    <div class="info-column">
                        <div class="info-item">
                            <span class="info-label">DESTINO:</span>
                            <span class="info-value">${vale.destino === 'vehiculo' ? 'VEHÍCULO DE LA EMPRESA' : 'CHACRA / CAMPO'}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">${vale.destino === 'vehiculo' ? 'VEHÍCULO:' : 'CHACRA:'}</span>
                            <span class="info-value">${destinoInfo.replace('Vehículo: ', '').replace('Chacra: ', '')}</span>
                        </div>
                        ${detalleDestino ? `
                        <div class="info-item">
                            <span class="info-label">DETALLE:</span>
                            <span class="info-value">${detalleDestino}</span>
                        </div>
                        ` : ''}
                    </div>
                    
                    <div class="info-column">
                        <div class="info-item">
                            <span class="info-label">TIPO COMBUSTIBLE:</span>
                            <span class="info-value">${vale.tipoCombustible === 'nafta' ? 'NAFTA SUPER' : 
                                    vale.tipoCombustible === 'diesel' ? 'DIESEL' : 'GASOIL'}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">CONTENEDOR:</span>
                            <span class="info-value">${vale.contenedor === 'tanque' ? 'TANQUE DEL VEHÍCULO' : 'BIDÓN / TAMBOR'}</span>
                        </div>
                    </div>
                </div>
                
                <!-- Cantidad destacada -->
                <div class="cantidad-destacada">
                    <div class="cantidad-container">
                        <span class="cantidad-label">CANTIDAD AUTORIZADA</span>
                        <div class="cantidad-valor">
                            <span class="litros">${vale.cantidad.toFixed(1)}</span>
                            <span class="unidad">LITROS</span>
                        </div>
                    </div>
                </div>
                
                <!-- Información del conductor -->
                <div class="conductor-info">
                    <div class="info-item">
                        <span class="info-label">CONDUCTOR / RESPONSABLE:</span>
                        <span class="info-value conductor-nombre">${vale.conductor.toUpperCase()}</span>
                    </div>
                </div>
                
                <!-- Observaciones -->
                ${vale.observaciones ? `
                <div class="observaciones">
                    <div class="obs-label">OBSERVACIONES:</div>
                    <div class="obs-text">${vale.observaciones}</div>
                </div>
                ` : ''}
                
                <!-- Código y firma -->
                <div class="firma-section">
                    <div class="codigo-qr">
                        <div class="qr-placeholder">
                            <div class="qr-text">CÓDIGO DE VALIDACIÓN</div>
                            <div class="qr-code">${qrCode}</div>
                        </div>
                    </div>
                    
                    <div class="firma-container">
                        <div class="firma-line"></div>
                        <div class="firma-label">FIRMA DEL CONDUCTOR / RESPONSABLE</div>
                    </div>
                </div>
            </div>
            
            <!-- Pie del vale -->
            <div class="vale-footer">
                <div class="footer-text">
                    <p>${printConfig.footer}</p>
                    <p>Vale impreso el ${fechaFormateada} a las ${horaActual} hs.</p>
                </div>
                <div class="footer-security">
                    <span class="security-text">DOCUMENTO VÁLIDO - NO DUPLICAR</span>
                </div>
            </div>
        </div>
    `;
    
    // Abrir ventana de impresión con estilos profesionales
    const ventanaImpresion = window.open('', '_blank');
    
    ventanaImpresion.document.write(`
        <html>
        <head>
            <title>Vale de Combustible #${vale.id} - San Formerio</title>
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Roboto:wght@300;400;500&display=swap');
                
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }
                
                body {
                    font-family: 'Roboto', sans-serif;
                    background: #f8f9fa;
                    color: #333;
                    padding: 20px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 100vh;
                }
                
                .vale-profesional {
                    width: 210mm;
                    min-height: 297mm;
                    background: white;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
                    border-radius: 12px;
                    overflow: hidden;
                    position: relative;
                    border: 1px solid #e0e0e0;
                }
                
                /* Encabezado */
                .vale-header {
                    background: linear-gradient(135deg, #1a5f7a 0%, #0d3c4f 100%);
                    color: white;
                    padding: 25px 30px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 4px solid #57cc99;
                }
                
                .logo-container {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }
                
                .logo-icon {
                    background: rgba(255, 255, 255, 0.15);
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 28px;
                    border: 2px solid rgba(255, 255, 255, 0.3);
                }
                
                .logo-text h1 {
                    font-family: 'Montserrat', sans-serif;
                    font-size: 24px;
                    font-weight: 700;
                    margin-bottom: 5px;
                    letter-spacing: 1px;
                }
                
                .logo-text p {
                    font-size: 13px;
                    opacity: 0.9;
                    font-weight: 300;
                }
                
                .vale-info {
                    text-align: right;
                }
                
                .vale-id, .vale-fecha {
                    margin-bottom: 8px;
                }
                
                .vale-id .label, .vale-fecha .label {
                    display: block;
                    font-size: 12px;
                    opacity: 0.8;
                    margin-bottom: 3px;
                    letter-spacing: 0.5px;
                }
                
                .vale-id .value {
                    font-family: 'Montserrat', sans-serif;
                    font-size: 28px;
                    font-weight: 700;
                    letter-spacing: 2px;
                    color: #ff9a3c;
                }
                
                .vale-fecha .value {
                    font-family: 'Montserrat', sans-serif;
                    font-size: 18px;
                    font-weight: 600;
                }
                
                /* Título */
                .vale-title {
                    padding: 25px 30px;
                    text-align: center;
                    background: #f8f9fa;
                    border-bottom: 2px solid #e9ecef;
                }
                
                .vale-title h2 {
                    font-family: 'Montserrat', sans-serif;
                    font-size: 22px;
                    font-weight: 600;
                    color: #1a5f7a;
                    margin-bottom: 12px;
                    letter-spacing: 1px;
                }
                
                .title-line {
                    width: 100px;
                    height: 3px;
                    background: linear-gradient(to right, #57cc99, #1a5f7a);
                    margin: 0 auto;
                    border-radius: 2px;
                }
                
                /* Contenido */
                .vale-content {
                    padding: 30px;
                }
                
                .info-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 30px;
                    margin-bottom: 30px;
                }
                
                .info-item {
                    margin-bottom: 20px;
                    padding-bottom: 15px;
                    border-bottom: 1px dashed #e0e0e0;
                }
                
                .info-label {
                    display: block;
                    font-size: 12px;
                    color: #6c757d;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    margin-bottom: 5px;
                    font-weight: 500;
                }
                
                .info-value {
                    display: block;
                    font-family: 'Montserrat', sans-serif;
                    font-size: 16px;
                    font-weight: 600;
                    color: #1a5f7a;
                }
                
                /* Cantidad destacada */
                .cantidad-destacada {
                    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                    border-radius: 12px;
                    padding: 30px;
                    margin: 40px 0;
                    border: 2px solid #1a5f7a;
                    text-align: center;
                    position: relative;
                    overflow: hidden;
                }
                
                .cantidad-destacada::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 5px;
                    background: linear-gradient(to right, #57cc99, #1a5f7a);
                }
                
                .cantidad-label {
                    font-size: 14px;
                    color: #6c757d;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    margin-bottom: 15px;
                    display: block;
                    font-weight: 500;
                }
                
                .cantidad-valor {
                    display: flex;
                    align-items: baseline;
                    justify-content: center;
                    gap: 10px;
                }
                
                .litros {
                    font-family: 'Montserrat', sans-serif;
                    font-size: 48px;
                    font-weight: 800;
                    color: #1a5f7a;
                    line-height: 1;
                }
                
                .unidad {
                    font-family: 'Montserrat', sans-serif;
                    font-size: 18px;
                    font-weight: 600;
                    color: #57cc99;
                    text-transform: uppercase;
                }
                
                /* Información del conductor */
                .conductor-info {
                    background: #f0f7ff;
                    border-radius: 8px;
                    padding: 20px;
                    margin: 30px 0;
                    border-left: 4px solid #1a5f7a;
                }
                
                .conductor-nombre {
                    font-size: 20px !important;
                    color: #1a5f7a !important;
                }
                
                /* Observaciones */
                .observaciones {
                    background: #fff8e1;
                    border-radius: 8px;
                    padding: 20px;
                    margin: 30px 0;
                    border-left: 4px solid #ff9a3c;
                }
                
                .obs-label {
                    font-size: 12px;
                    color: #ff9a3c;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    margin-bottom: 10px;
                    font-weight: 600;
                }
                
                .obs-text {
                    font-size: 14px;
                    color: #333;
                    line-height: 1.6;
                }
                
                /* Sección de firma y código */
                .firma-section {
                    display: grid;
                    grid-template-columns: 1fr 2fr;
                    gap: 40px;
                    margin-top: 50px;
                    padding-top: 30px;
                    border-top: 2px solid #e9ecef;
                }
                
                .codigo-qr {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .qr-placeholder {
                    text-align: center;
                    padding: 20px;
                    border: 2px dashed #1a5f7a;
                    border-radius: 8px;
                    min-width: 180px;
                }
                
                .qr-text {
                    font-size: 11px;
                    color: #6c757d;
                    text-transform: uppercase;
                    margin-bottom: 10px;
                    letter-spacing: 0.5px;
                }
                
                .qr-code {
                    font-family: 'Montserrat', monospace;
                    font-size: 14px;
                    font-weight: 600;
                    color: #1a5f7a;
                    letter-spacing: 1px;
                }
                
                .firma-container {
                    text-align: center;
                    padding-top: 40px;
                }
                
                .firma-line {
                    width: 300px;
                    height: 1px;
                    background: #333;
                    margin: 0 auto 10px;
                }
                
                .firma-label {
                    font-size: 12px;
                    color: #6c757d;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }
                
                /* Pie del vale */
                .vale-footer {
                    background: #1a5f7a;
                    color: white;
                    padding: 20px 30px;
                    text-align: center;
                    margin-top: 40px;
                }
                
                .footer-text {
                    margin-bottom: 15px;
                }
                
                .footer-text p {
                    font-size: 12px;
                    opacity: 0.9;
                    line-height: 1.5;
                    margin-bottom: 5px;
                }
                
                .security-text {
                    font-family: 'Montserrat', sans-serif;
                    font-size: 11px;
                    font-weight: 600;
                    letter-spacing: 1px;
                    color: #ff9a3c;
                    text-transform: uppercase;
                }
                
                /* Elementos decorativos */
                .watermark {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%) rotate(-45deg);
                    font-family: 'Montserrat', sans-serif;
                    font-size: 120px;
                    font-weight: 900;
                    color: rgba(26, 95, 122, 0.05);
                    pointer-events: none;
                    user-select: none;
                    z-index: 0;
                }
                
                /* Estilos para impresión */
                @media print {
                    body {
                        background: white;
                        padding: 0;
                    }
                    
                    .vale-profesional {
                        width: 100%;
                        height: 100%;
                        box-shadow: none;
                        border-radius: 0;
                        border: none;
                        margin: 0;
                    }
                    
                    .no-print {
                        display: none;
                    }
                    
                    @page {
                        size: A4;
                        margin: 0;
                    }
                }
            </style>
        </head>
        <body>
            ${valeHTML}
            <div class="watermark">SAN FORMERIO</div>
            <div class="no-print" style="margin-top: 30px; text-align: center;">
                <button onclick="window.print()" style="padding: 12px 24px; background: #1a5f7a; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 500; margin-right: 10px;">
                    <i class="fas fa-print"></i> Imprimir Vale
                </button>
                <button onclick="window.close()" style="padding: 12px 24px; background: #6c757d; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 500;">
                    <i class="fas fa-times"></i> Cerrar
                </button>
            </div>
            <script>
                window.onload = function() {
                    // Auto-imprimir después de 500ms (da tiempo para cargar)
                    setTimeout(() => {
                        window.print();
                    }, 500);
                }
            </script>
        </body>
        </html>
    `);
    
    ventanaImpresion.document.close();
}

// Función para actualizar estadísticas
function actualizarEstadisticas() {
    // Calcular totales
    const totalVales = vales.length;
    
    let totalLitros = 0;
    
    vales.forEach(vale => {
        totalLitros += vale.cantidad;
    });
    
    // Actualizar elementos del DOM
    document.getElementById('totalVales').textContent = totalVales;
    document.getElementById('totalVehiculos').textContent = vehiculos.length;
    document.getElementById('totalChacras').textContent = chacras.length;
    document.getElementById('totalLitros').textContent = totalLitros.toFixed(1) + ' L';
}

// Función para cargar tabla de vehículos
function cargarTablaVehiculos() {
    const tbody = document.getElementById('vehiclesTableBody');
    tbody.innerHTML = '';
    
    vehiculos.forEach(vehiculo => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td><input type="checkbox" data-id="${vehiculo.id}" class="vehicle-checkbox"></td>
            <td>${vehiculo.patente}</td>
            <td>${vehiculo.marca}</td>
            <td>${vehiculo.tipo}</td>
            <td>${vehiculo.combustible === 'nafta' ? 'Nafta Super' : 
                  vehiculo.combustible === 'diesel' ? 'Diesel' : 'Gasoil'}</td>
            <td>${vehiculo.consumo ? vehiculo.consumo + ' L/100km' : 'No especificado'}</td>
        `;
        
        tbody.appendChild(fila);
    });
    
    // Agregar eventos a los checkboxes
    document.querySelectorAll('.vehicle-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const checkboxes = document.querySelectorAll('.vehicle-checkbox');
            const anyChecked = Array.from(checkboxes).some(cb => cb.checked);
            
            document.getElementById('editVehicleBtn').disabled = !anyChecked;
            document.getElementById('deleteVehicleBtn').disabled = !anyChecked;
        });
    });
}

// Función para cargar tabla de chacras
function cargarTablaChacras() {
    const tbody = document.getElementById('chacrasTableBody');
    tbody.innerHTML = '';
    
    chacras.forEach(chacra => {
        // Calcular total de combustible para esta chacra
        const totalCombustible = vales
            .filter(v => v.chacra === chacra.id)
            .reduce((total, vale) => total + vale.cantidad, 0);
        
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td><input type="checkbox" data-id="${chacra.id}" class="chacra-checkbox"></td>
            <td>${chacra.nombre}</td>
            <td>${chacra.ubicacion}</td>
            <td>${chacra.responsable}</td>
            <td>${totalCombustible.toFixed(1)} L</td>
        `;
        
        tbody.appendChild(fila);
    });
    
    // Agregar eventos a los checkboxes
    document.querySelectorAll('.chacra-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const checkboxes = document.querySelectorAll('.chacra-checkbox');
            const anyChecked = Array.from(checkboxes).some(cb => cb.checked);
            
            document.getElementById('editChacraBtn').disabled = !anyChecked;
            document.getElementById('deleteChacraBtn').disabled = !anyChecked;
        });
    });
}

// Función para cargar tabla de conductores
function cargarTablaConductores() {
    const tbody = document.getElementById('conductoresTableBody');
    tbody.innerHTML = '';
    
    conductores.forEach(conductor => {
        // Calcular total de vales para este conductor
        const totalVales = vales.filter(v => v.conductorId === conductor.id).length;
        
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td><input type="checkbox" data-id="${conductor.id}" class="conductor-checkbox"></td>
            <td>${conductor.nombre}</td>
            <td>${conductor.dni}</td>
            <td>${conductor.licencia}</td>
            <td>${conductor.telefono || 'No especificado'}</td>
        `;
        
        tbody.appendChild(fila);
    });
    
    // Agregar eventos a los checkboxes
    document.querySelectorAll('.conductor-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const checkboxes = document.querySelectorAll('.conductor-checkbox');
            const anyChecked = Array.from(checkboxes).some(cb => cb.checked);
            
            document.getElementById('editConductorBtn').disabled = !anyChecked;
            document.getElementById('deleteConductorBtn').disabled = !anyChecked;
        });
    });
}

// Función para mostrar modal
function mostrarModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
}

// Función para cerrar modal
function cerrarModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Función para guardar vehículo
function guardarVehiculo() {
    const form = document.getElementById('vehicleForm');
    const patente = document.getElementById('vehiclePatente').value;
    const marca = document.getElementById('vehicleMarca').value;
    const tipo = document.getElementById('vehicleTipo').value;
    const combustible = document.getElementById('vehicleCombustible').value;
    const consumo = document.getElementById('vehicleConsumo').value;
    
    // Validar datos
    if (!patente || !marca || !tipo || !combustible) {
        alert('Por favor complete todos los campos obligatorios');
        return;
    }
    
    if (form.dataset.editId) {
        // Editar vehículo existente
        const index = vehiculos.findIndex(v => v.id === form.dataset.editId);
        if (index !== -1) {
            vehiculos[index] = {
                ...vehiculos[index],
                patente,
                marca,
                tipo,
                combustible,
                consumo: consumo || null
            };
        }
    } else {
        // Crear nuevo vehículo
        const nuevoVehiculo = {
            id: 'VH' + Date.now().toString().substring(7) + Math.floor(Math.random() * 1000),
            patente,
            marca,
            tipo,
            combustible,
            consumo: consumo || null,
            fechaRegistro: new Date().toISOString()
        };
        
        vehiculos.push(nuevoVehiculo);
    }
    
    // Guardar en localStorage
    guardarEnLocalStorage();
    
    // Actualizar interfaz
    llenarSelectVehiculos();
    cargarTablaVehiculos();
    actualizarEstadisticas();
    
    // Cerrar modal
    cerrarModal('vehicleModal');
    
    // Mostrar mensaje de éxito
    alert('Vehículo guardado exitosamente');
}

// Función para guardar chacra
function guardarChacra() {
    const form = document.getElementById('chacraForm');
    const nombre = document.getElementById('chacraNombre').value;
    const ubicacion = document.getElementById('chacraUbicacion').value;
    const responsable = document.getElementById('chacraResponsable').value;
    
    // Validar datos
    if (!nombre || !ubicacion || !responsable) {
        alert('Por favor complete todos los campos obligatorios');
        return;
    }
    
    if (form.dataset.editId) {
        // Editar chacra existente
        const index = chacras.findIndex(c => c.id === form.dataset.editId);
        if (index !== -1) {
            chacras[index] = {
                ...chacras[index],
                nombre,
                ubicacion,
                responsable
            };
        }
    } else {
        // Crear nueva chacra
        const nuevaChacra = {
            id: 'chacra_' + nombre.toLowerCase().replace(/ /g, '_'),
            nombre,
            ubicacion,
            responsable,
            fechaRegistro: new Date().toISOString()
        };
        
        chacras.push(nuevaChacra);
    }
    
    // Guardar en localStorage
    guardarEnLocalStorage();
    
    // Actualizar interfaz
    llenarSelectChacras();
    cargarTablaChacras();
    actualizarEstadisticas();
    
    // Cerrar modal
    cerrarModal('chacraModal');
    
    // Mostrar mensaje de éxito
    alert('Chacra guardada exitosamente');
}

// Función para guardar conductor
function guardarConductor() {
    const form = document.getElementById('conductorForm');
    const nombre = document.getElementById('conductorNombre').value;
    const dni = document.getElementById('conductorDNI').value;
    const licencia = document.getElementById('conductorLicencia').value;
    const telefono = document.getElementById('conductorTelefono').value;
    
    // Validar datos
    if (!nombre || !dni || !licencia) {
        alert('Por favor complete todos los campos obligatorios');
        return;
    }
    
    if (form.dataset.editId) {
        // Editar conductor existente
        const index = conductores.findIndex(c => c.id === form.dataset.editId);
        if (index !== -1) {
            conductores[index] = {
                ...conductores[index],
                nombre,
                dni,
                licencia,
                telefono: telefono || null
            };
        }
    } else {
        // Crear nuevo conductor
        const nuevoConductor = {
            id: 'CON' + Date.now().toString().substring(7) + Math.floor(Math.random() * 1000),
            nombre,
            dni,
            licencia,
            telefono: telefono || null,
            fechaRegistro: new Date().toISOString()
        };
        
        conductores.push(nuevoConductor);
    }
    
    // Guardar en localStorage
    guardarEnLocalStorage();
    
    // Actualizar interfaz
    llenarSelectConductores();
    cargarTablaConductores();
    actualizarEstadisticas();
    
    // Cerrar modal
    cerrarModal('conductorModal');
    
    // Mostrar mensaje de éxito
    alert('Conductor guardado exitosamente');
}

// Función para configurar gráfico
function configurarGrafico() {
    const ctx = document.getElementById('consumptionChart').getContext('2d');
    
    // Datos de ejemplo para el gráfico
    const data = {
        labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
        datasets: [
            {
                label: 'Nafta Super (L)',
                data: [120, 150, 180, 200, 170, 160, 190, 210, 180, 200, 220, 240],
                backgroundColor: 'rgba(26, 95, 122, 0.5)',
                borderColor: 'rgba(26, 95, 122, 1)',
                borderWidth: 1
            },
            {
                label: 'Diesel (L)',
                data: [300, 320, 350, 380, 400, 420, 450, 470, 440, 460, 480, 500],
                backgroundColor: 'rgba(87, 204, 153, 0.5)',
                borderColor: 'rgba(87, 204, 153, 1)',
                borderWidth: 1
            },
            {
                label: 'Gasoil (L)',
                data: [200, 220, 240, 260, 280, 300, 320, 340, 310, 330, 350, 370],
                backgroundColor: 'rgba(255, 154, 60, 0.5)',
                borderColor: 'rgba(255, 154, 60, 1)',
                borderWidth: 1
            }
        ]
    };
    
    const config = {
        type: 'bar',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Litros'
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    text: 'Consumo Mensual de Combustible'
                }
            }
        }
    };
    
    new Chart(ctx, config);
}

// Función para generar reporte
function generarReporte() {
    const reportType = document.getElementById('reportType').value;
    const reportMonth = document.getElementById('reportMonth').value;
    const reportStartDate = document.getElementById('reportStartDate').value;
    const reportEndDate = document.getElementById('reportEndDate').value;
    
    // Filtrar vales según tipo de reporte
    let valesFiltrados = [...vales];
    let tituloReporte = '';
    
    if (reportType === 'monthly') {
        // Reporte mensual
        const [year, month] = reportMonth.split('-');
        valesFiltrados = valesFiltrados.filter(v => {
            const fechaVale = new Date(v.fecha);
            return fechaVale.getFullYear() === parseInt(year) && 
                   fechaVale.getMonth() + 1 === parseInt(month);
        });
        
        const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        tituloReporte = `Reporte Mensual - ${meses[parseInt(month)-1]} ${year}`;
        
    } else if (reportType === 'biweekly') {
        // Reporte quincenal (últimos 15 días)
        const quinceDiasAtras = new Date();
        quinceDiasAtras.setDate(quinceDiasAtras.getDate() - 15);
        valesFiltrados = valesFiltrados.filter(v => new Date(v.fecha) >= quinceDiasAtras);
        
        tituloReporte = 'Reporte Quincenal';
        
    } else if (reportType === 'custom' && reportStartDate && reportEndDate) {
        // Reporte personalizado
        valesFiltrados = valesFiltrados.filter(v => {
            const fechaVale = new Date(v.fecha);
            return fechaVale >= new Date(reportStartDate) && 
                   fechaVale <= new Date(reportEndDate);
        });
        
        tituloReporte = `Reporte Personalizado (${formatearFecha(reportStartDate)} - ${formatearFecha(reportEndDate)})`;
        
    } else if (reportType === 'vehiculo') {
        // Reporte por vehículo (agrupado)
        tituloReporte = 'Reporte por Vehículo';
        // Implementación específica para agrupar por vehículo
        
    } else if (reportType === 'chacra') {
        // Reporte por chacra (agrupado)
        tituloReporte = 'Reporte por Chacra';
        // Implementación específica para agrupar por chacra
    }
    
    // Calcular resumen
    let totalLitros = 0;
    
    valesFiltrados.forEach(vale => {
        totalLitros += vale.cantidad;
    });
    
    const promedioVale = valesFiltrados.length > 0 ? totalLitros / valesFiltrados.length : 0;
    
    // Actualizar resumen
    document.getElementById('reportTotalLitros').textContent = totalLitros.toFixed(1) + ' L';
    document.getElementById('reportPromedioVale').textContent = promedioVale.toFixed(1) + ' L';
    document.getElementById('reportTotalVales').textContent = valesFiltrados.length;
    
    // Actualizar tabla de reporte
    const tbody = document.getElementById('reportTableBody');
    tbody.innerHTML = '';
    
    valesFiltrados.forEach(vale => {
        const fila = document.createElement('tr');
        
        // Obtener información del destino
        let destinoInfo = '';
        if (vale.destino === 'vehiculo' && vale.vehiculo) {
            const vehiculo = vehiculos.find(v => v.id === vale.vehiculo);
            destinoInfo = vehiculo ? `Vehículo: ${vehiculo.patente}` : 'Vehículo no encontrado';
        } else if (vale.destino === 'chacra' && vale.chacra) {
            const chacra = chacras.find(c => c.id === vale.chacra);
            destinoInfo = chacra ? `Chacra: ${chacra.nombre}` : 'Chacra no encontrada';
        }
        
        fila.innerHTML = `
            <td>${formatearFecha(vale.fecha)}</td>
            <td>${destinoInfo}</td>
            <td>${vale.tipoCombustible === 'nafta' ? 'Nafta Super' : 
                  vale.tipoCombustible === 'diesel' ? 'Diesel' : 'Gasoil'}</td>
            <td>${vale.cantidad.toFixed(1)} L</td>
            <td>${vale.conductor}</td>
        `;
        
        tbody.appendChild(fila);
    });
}

// Función mejorada para exportar reporte a Excel
function exportarReporteExcel() {
    // Obtener datos de la tabla de reporte
    const filas = document.querySelectorAll('#reportTable tbody tr');
    
    if (filas.length === 0) {
        alert('No hay datos para exportar. Genere un reporte primero.');
        return;
    }
    
    // Crear libro de trabajo
    const wb = XLSX.utils.book_new();
    const wsData = [];
    
    // Título y metadatos
    const tituloReporte = document.getElementById('pageTitle').textContent;
    wsData.push(["SAN FORMERIO - REPORTE DE COMBUSTIBLE"]);
    wsData.push([tituloReporte]);
    wsData.push([`Fecha de generación: ${new Date().toLocaleDateString('es-AR')}`]);
    wsData.push([`Total de litros: ${document.getElementById('reportTotalLitros').textContent}`]);
    wsData.push([`Total de vales: ${document.getElementById('reportTotalVales').textContent}`]);
    wsData.push([]);
    
    // Encabezados
    wsData.push(["Fecha", "Destino", "Tipo Combustible", "Cantidad (L)", "Conductor"]);
    
    // Datos
    filas.forEach(fila => {
        const celdas = fila.querySelectorAll('td');
        const filaData = Array.from(celdas).map(celda => celda.textContent);
        wsData.push(filaData);
    });
    
    // Crear hoja de trabajo
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    
    // Ajustar anchos de columna
    ws['!cols'] = [
        {wch: 12}, // Fecha
        {wch: 30}, // Destino
        {wch: 15}, // Tipo Combustible
        {wch: 12}, // Cantidad
        {wch: 20}  // Conductor
    ];
    
    XLSX.utils.book_append_sheet(wb, ws, "Reporte Detallado");
    
    // Generar archivo
    const fecha = new Date().toISOString().slice(0,10).replace(/-/g, '');
    XLSX.writeFile(wb, `Reporte_Detallado_${fecha}.xlsx`);
}

// Actualizar la función exportarSeccionActualExcel para usar las nuevas funciones
function exportarSeccionActualExcel() {
    if (currentSection === 'vales') {
        exportarTablaExcel();
    } else if (currentSection === 'reportes') {
        exportarReporteExcel();
    } else if (currentSection === 'vehiculos') {
        exportarVehiculosExcel();
    } else if (currentSection === 'chacras') {
        exportarChacrasExcel();
    } else if (currentSection === 'conductores') {
        exportarConductoresExcel();
    } else {
        alert('La exportación a Excel está disponible en las secciones "Vales", "Reportes", "Vehículos", "Chacras" y "Conductores"');
    }
}

// Funciones adicionales para exportar otras secciones
function exportarVehiculosExcel() {
    const wb = XLSX.utils.book_new();
    const wsData = [];
    
    wsData.push(["SAN FORMERIO - INVENTARIO DE VEHÍCULOS"]);
    wsData.push([`Fecha de generación: ${new Date().toLocaleDateString('es-AR')}`]);
    wsData.push([]);
    
    wsData.push(["Patente", "Marca/Modelo", "Tipo", "Combustible", "Consumo (L/100km)", "Fecha Registro"]);
    
    vehiculos.forEach(vehiculo => {
        wsData.push([
            vehiculo.patente,
            vehiculo.marca,
            vehiculo.tipo,
            vehiculo.combustible === 'nafta' ? 'Nafta Super' : 'Diesel/Gasoil',
            vehiculo.consumo || 'No especificado',
            formatearFecha(vehiculo.fechaRegistro)
        ]);
    });
    
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    ws['!cols'] = [
        {wch: 12}, {wch: 20}, {wch: 15}, 
        {wch: 15}, {wch: 18}, {wch: 15}
    ];
    
    XLSX.utils.book_append_sheet(wb, ws, "Vehículos");
    
    const fecha = new Date().toISOString().slice(0,10).replace(/-/g, '');
    XLSX.writeFile(wb, `Inventario_Vehiculos_${fecha}.xlsx`);
}

function exportarChacrasExcel() {
    const wb = XLSX.utils.book_new();
    const wsData = [];
    
    wsData.push(["SAN FORMERIO - REGISTRO DE CHACRAS/CAMPOS"]);
    wsData.push([`Fecha de generación: ${new Date().toLocaleDateString('es-AR')}`]);
    wsData.push([]);
    
    wsData.push(["Nombre", "Ubicación", "Responsable", "Consumo Total (L)", "Fecha Registro"]);
    
    chacras.forEach(chacra => {
        const totalCombustible = vales
            .filter(v => v.chacra === chacra.id)
            .reduce((total, vale) => total + vale.cantidad, 0);
            
        wsData.push([
            chacra.nombre,
            chacra.ubicacion,
            chacra.responsable,
            totalCombustible.toFixed(1) + " L",
            formatearFecha(chacra.fechaRegistro)
        ]);
    });
    
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    ws['!cols'] = [
        {wch: 20}, {wch: 30}, {wch: 20}, 
        {wch: 18}, {wch: 15}
    ];
    
    XLSX.utils.book_append_sheet(wb, ws, "Chacras");
    
    const fecha = new Date().toISOString().slice(0,10).replace(/-/g, '');
    XLSX.writeFile(wb, `Registro_Chacras_${fecha}.xlsx`);
}

function exportarConductoresExcel() {
    const wb = XLSX.utils.book_new();
    const wsData = [];
    
    wsData.push(["SAN FORMERIO - REGISTRO DE CONDUCTORES"]);
    wsData.push([`Fecha de generación: ${new Date().toLocaleDateString('es-AR')}`]);
    wsData.push([]);
    
    wsData.push(["Nombre", "DNI", "Licencia", "Teléfono", "Vales Asignados", "Consumo Total (L)", "Fecha Registro"]);
    
    conductores.forEach(conductor => {
        const valesConductor = vales.filter(v => v.conductorId === conductor.id);
        const totalCombustible = valesConductor.reduce((total, vale) => total + vale.cantidad, 0);
        
        wsData.push([
            conductor.nombre,
            conductor.dni,
            conductor.licencia,
            conductor.telefono || 'No especificado',
            valesConductor.length,
            totalCombustible.toFixed(1) + " L",
            formatearFecha(conductor.fechaRegistro)
        ]);
    });
    
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    ws['!cols'] = [
        {wch: 20}, {wch: 12}, {wch: 12}, 
        {wch: 15}, {wch: 15}, {wch: 18}, {wch: 15}
    ];
    
    XLSX.utils.book_append_sheet(wb, ws, "Conductores");
    
    const fecha = new Date().toISOString().slice(0,10).replace(/-/g, '');
    XLSX.writeFile(wb, `Registro_Conductores_${fecha}.xlsx`);
}

// Función para imprimir sección actual
function imprimirSeccionActual() {
    const seccion = document.querySelector('.page-section.active');
    const titulo = document.getElementById('pageTitle').textContent;
    
    const ventanaImpresion = window.open('', '_blank');
    
    ventanaImpresion.document.write(`
        <html>
        <head>
            <title>${titulo} - San Formerio</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                h1 { color: #1a5f7a; text-align: center; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; }
                @media print {
                    .no-print { display: none; }
                    body { margin: 0; }
                }
            </style>
        </head>
        <body>
            <h1>San Formerio - ${titulo}</h1>
            <p>Fecha de generación: ${new Date().toLocaleDateString('es-AR')}</p>
            ${seccion.innerHTML}
            <div class="no-print" style="margin-top: 30px; text-align: center;">
                <button onclick="window.print()">Imprimir</button>
                <button onclick="window.close()">Cerrar</button>
            </div>
        </body>
        </html>
    `);
    
    ventanaImpresion.document.close();
}

// Función para exportar sección actual a Excel
function exportarSeccionActualExcel() {
    // Esta función sería específica para cada sección
    // Por ahora, exportamos la tabla si estamos en la sección de vales o reportes
    if (currentSection === 'vales') {
        exportarTablaExcel();
    } else if (currentSection === 'reportes') {
        exportarReporteExcel();
    } else {
        alert('La exportación a Excel está disponible en las secciones "Vales" y "Reportes"');
    }
}

// Función para respaldar datos
function respaldarDatos() {
    const datos = {
        vales: vales,
        vehiculos: vehiculos,
        chacras: chacras,
        conductores: conductores,
        fechaRespaldo: new Date().toISOString()
    };
    
    const datosStr = JSON.stringify(datos, null, 2);
    const blob = new Blob([datosStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `respaldo_san_formerio_${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    alert('Respaldo de datos generado exitosamente');
}

// Función para restaurar datos
function restaurarDatos() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const datos = JSON.parse(e.target.result);
                
                if (confirm('¿Está seguro de restaurar los datos? Esto sobrescribirá los datos actuales.')) {
                    vales = datos.vales || [];
                    vehiculos = datos.vehiculos || [];
                    chacras = datos.chacras || [];
                    conductores = datos.conductores || [];
                    
                    guardarEnLocalStorage();
                    cargarDatosIniciales();
                    actualizarEstadisticas();
                    
                    alert('Datos restaurados exitosamente');
                }
            } catch (error) {
                alert('Error al leer el archivo de respaldo: ' + error.message);
            }
        };
        reader.readAsText(file);
    };
    
    input.click();
}

// Función para eliminar todos los datos
function eliminarTodosLosDatos() {
    localStorage.removeItem('valesSanFormerio');
    localStorage.removeItem('vehiculosSanFormerio');
    localStorage.removeItem('chacrasSanFormerio');
    localStorage.removeItem('conductoresSanFormerio');
    
    vales = [];
    vehiculos = [];
    chacras = [];
    conductores = [];
    
    cargarDatosIniciales();
    actualizarEstadisticas();
    
    alert('Todos los datos han sido eliminados');
}

// Función para guardar configuración de impresión
function guardarConfiguracionImpresion() {
    const printHeader = document.getElementById('printHeader').value;
    const printFooter = document.getElementById('printFooter').value;
    
    localStorage.setItem('printConfigSanFormerio', JSON.stringify({
        header: printHeader,
        footer: printFooter
    }));
    
    alert('Configuración de impresión guardada exitosamente');
}

// Funciones globales para uso en eventos onclick
window.verDetalleVale = verDetalleVale;
window.imprimirValeIndividual = imprimirValeIndividual;