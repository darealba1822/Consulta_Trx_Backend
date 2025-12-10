const path = require('path');
const dotenv = require('dotenv');

// CARGA DE DOTENV (Para llenar process.env antes de todo)
dotenv.config({ path: path.resolve(__dirname, '.env') }); 


const express = require('express');
const cors = require('cors');


// IMPORTACIÓN DE LA FUNCIÓN DE INICIALIZACIÓN DOBLE (initializeDB) ⚡
const { initializeDB } = require('./src/db');
const transaccionRoutes = require('./src/routes/transaccionRoutes'); 


const app = express();
const PORT = process.env.PORT || 3300; 

// INICIALIZACIÓN DE LA CONEXIÓN
// poolPromise ahora espera que ambas conexiones se establezcan (Promise.all).
const poolPromise = initializeDB(); 


// MIDDLEWARE
app.use(cors()); 
app.use(express.json());

// RUTAS API
app.use('/api', transaccionRoutes);


// INICIO DEL SERVIDOR (Solo si ambas DBs inician o al menos la principal)
poolPromise.then(() => {
    app.listen(PORT, () => {
        console.log(`Servidor Node.js corriendo en http://localhost:${PORT}`);
    });
}).catch(err => {
    // Esto capturará fallos críticos en la DB (como timeout o credenciales).
    console.error('No se pudo iniciar el servidor debido a errores de DB:', err);
});