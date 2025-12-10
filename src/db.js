
const sql = require('mssql');

// Construye la dirección del servidor (IP + \INSTANCE)
const buildServerAddress = (host, instanceName) => {
    // Si la instancia está definida, concatena Host\Instance
    if (instanceName && instanceName !== 'null' && instanceName !== 'undefined') {
        return `${host}\\${instanceName}`;
    }
    // Si no hay instancia o es la base, retorna solo el host
    return host;
};

// Configuración Base de la DB Principal
const configMain = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER, 
    database: process.env.DB_DATABASE,
    port: parseInt(process.env.DB_PORT),
    requestTimeout: 30000,
    pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
    options: { encrypt: false, trustServerCertificate: true },
};

// Configuración para Transacciones (usando INSTANCE_NAME_TRANSACTION)
const configTransaction = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    // Construimos el server usando el host base y la instancia de transacción
    server: buildServerAddress(process.env.DB_SERVER, process.env.INSTANCE_NAME_TRANSACTION),
    database: process.env.DATABASE_TRANSACTION,
    port: parseInt(process.env.DB_PORT),
    requestTimeout: 30000,
    pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
    options: { encrypt: false, trustServerCertificate: true },
};

// ----------------------------------------------------
// INICIALIZACIÓN RETRASADA (Para evitar el error 'undefined')
// ----------------------------------------------------

let mainPoolPromise;
let transactionPoolPromise;

// ⚡ La función initializeDB ahora inicia ambas conexiones ⚡
const initializeDB = () => {
    // Verificar si ya se intentó la conexión
    if (mainPoolPromise) {
        return Promise.all([mainPoolPromise, transactionPoolPromise]);
    }
    
    // Verificación de existencia de variables de entorno
    if (!process.env.DB_SERVER) {
        console.error('❌ ERROR CRÍTICO: Las variables de entorno no se cargaron antes de la inicialización de la DB.');
        process.exit(1); 
    }

    // 1. Conexión Principal
    mainPoolPromise = sql.connect(configMain)
        .then(pool => {
            console.log(`✅ CONEXIÓN EXITOSA A LA DB PRINCIPAL: ${configMain.database}`);
            return pool;
        })
        .catch(err => {
            console.error('❌ NO SE PUDO CONECTAR A LA DB PRINCIPAL:', err.message);
            process.exit(1); 
        });

    // 2. Conexión de Transacciones
    transactionPoolPromise = sql.connect(configTransaction)
        .then(pool => {
            console.log(`✅ CONEXIÓN EXITOSA A LA DB TRANSACCIÓN: ${configTransaction.database}`);
            return pool;
        })
        .catch(err => {
            console.error('❌ NO SE PUDO CONECTAR A LA DB TRANSACCIÓN:', err.message);
            return null; // Permitimos que el servicio principal funcione si esto falla
        });
        
    // Retorna una promesa que se resuelve cuando ambas conexiones han intentado establecerse
    return Promise.all([mainPoolPromise, transactionPoolPromise]);
};

// ----------------------------------------------------
// EXPORTACIÓN DE ACCESO
// ----------------------------------------------------
module.exports = {
    sql,
    initializeDB,
    // Métodos para acceder a los pools en los controladores
    getMainPool: () => mainPoolPromise,
    getTransactionPool: () => transactionPoolPromise,
};