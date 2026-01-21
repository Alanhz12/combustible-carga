// Datos de ejemplo para la aplicación
const datosEjemplo = {
    vales: [
        {
            id: 'V001',
            tipoCombustible: 'diesel',
            destino: 'vehiculo',
            vehiculo: 'VH001',
            chacra: null,
            contenedor: 'tanque',
            cantidad: 50.5,
            conductor: 'Juan Pérez',
            fecha: '2023-11-15',
            observaciones: 'Combustible para viaje a Córdoba',
            fechaRegistro: '2023-11-15T10:30:00Z'
        },
        {
            id: 'V002',
            tipoCombustible: 'nafta',
            destino: 'vehiculo',
            vehiculo: 'VH002',
            chacra: null,
            contenedor: 'tanque',
            cantidad: 35.0,
            conductor: 'Carlos Rodríguez',
            fecha: '2023-11-14',
            observaciones: '',
            fechaRegistro: '2023-11-14T15:45:00Z'
        },
        {
            id: 'V003',
            tipoCombustible: 'gasoil',
            destino: 'chacra',
            vehiculo: null,
            chacra: 'chacra_norte',
            contenedor: 'bidon',
            cantidad: 80.0,
            conductor: 'Roberto Sánchez',
            fecha: '2023-11-13',
            observaciones: 'Para tractor y generador',
            fechaRegistro: '2023-11-13T09:15:00Z'
        }
    ],
    
    vehiculos: [
        {
            id: 'VH001',
            patente: 'ABC123',
            marca: 'Ford Ranger',
            tipo: 'camioneta',
            combustible: 'diesel',
            consumo: 12.5,
            fechaRegistro: '2023-01-15T00:00:00Z'
        },
        {
            id: 'VH002',
            patente: 'DEF456',
            marca: 'Toyota Hilux',
            tipo: 'camioneta',
            combustible: 'nafta',
            consumo: 14.0,
            fechaRegistro: '2023-02-20T00:00:00Z'
        }
    ],
    
    chacras: [
        {
            id: 'chacra_norte',
            nombre: 'Chacra Norte',
            ubicacion: 'Ruta 9 km 45',
            responsable: 'Roberto Sánchez',
            fechaRegistro: '2023-01-10T00:00:00Z'
        },
        {
            id: 'chacra_sur',
            nombre: 'Chacra Sur',
            ubicacion: 'Ruta 34 km 120',
            responsable: 'Pedro Martínez',
            fechaRegistro: '2023-01-12T00:00:00Z'
        },
        {
            id: 'chacra_este',
            nombre: 'Chacra Este',
            ubicacion: 'Ruta 19 km 80',
            responsable: 'Luis Fernández',
            fechaRegistro: '2023-01-15T00:00:00Z'
        }
    ],
    
    conductores: [
        {
            id: 'CON001',
            nombre: 'Juan Pérez',
            dni: '30123456',
            licencia: 'B123456',
            telefono: '3516123456',
            fechaRegistro: '2023-01-05T00:00:00Z'
        },
        {
            id: 'CON002',
            nombre: 'Carlos Rodríguez',
            dni: '32234567',
            licencia: 'B234567',
            telefono: '3516234567',
            fechaRegistro: '2023-01-10T00:00:00Z'
        },
        {
            id: 'CON003',
            nombre: 'Roberto Sánchez',
            dni: '33345678',
            licencia: 'A345678',
            telefono: '3516345678',
            fechaRegistro: '2023-01-15T00:00:00Z'
        }
    ]
};