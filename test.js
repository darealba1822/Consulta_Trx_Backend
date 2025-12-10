// test.js (Solo para prueba)
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') }); 

console.log(`Prueba de carga: ${process.env.DB_SERVER}`);