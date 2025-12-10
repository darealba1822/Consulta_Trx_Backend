
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');

const { initializePool } = require('./src/db');
const transaccionRoutes = require('./src/routes/transaccionRoutes');

const app = express();
const PORT = process.env.PORT || 3300;

const poolPromise = initializePool();

// Middleware
app.use(cors()); // Permite peticiones de Angular
app.use(express.json());

// Rutas API
app.use('/api', transaccionRoutes);

// Inicio del servidor
poolPromise.then(() => {
    app.listen(PORT, () => {
        console.log(`Servidor Node.js corriendo en http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('No se pudo iniciar el servidor debido a errores de DB:', err);
});