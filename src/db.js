
const sql = require('mssql');

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    port: parseInt(process.env.DB_PORT, 10), // Convertir a número entero
    options: {
        encrypt: false, // Cambiar a true si usas Azure o SSL
        enableArithAbort: true,
        trustServerCertificate: true // Usar si encrypt es false y tienes problemas de certificado
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000 
    }
};
// Console.log de verificación FINAL antes de intentar la conexión
console.log('--- Verificación Final DB Config ---');
console.log(`DB_SERVER: ${config.server}`);
console.log(`DB_USER: ${config.user}`);
console.log('------------------------------------');

let poolInstance = null;

const initializePool = () => {
    if (poolInstance) {
        return Promise.resolve(poolInstance);
    }
    
    // Si esta verificación falla, index.js no hizo bien la carga del .env
    if (!config.server) {
        console.error('❌ ERROR CRÍTICO: Las variables de entorno no se cargaron antes de la inicialización de la DB.');
        process.exit(1); 
    }

    return sql.connect(config) // La conexión se inicia AQUÍ
        .then(pool => {
            console.log('✅ Conectado a SQL Server.');
            poolInstance = pool;
            return pool;
        })
        .catch(err => {
            console.error('❌ Error de conexión a la base de datos:', err.message);
            process.exit(1); 
        });
};

module.exports = {
    sql,
    initializePool
};