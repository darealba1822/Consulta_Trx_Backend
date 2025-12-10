const express = require('express');
const router = express.Router();
const { callSP_TRX_FACILITO } = require('../controllers/transaccionController');

// Define la ruta API para consultar transacciones
// Ejemplo de llamada desde Angular: /api/transacciones?codigoProducto=007&fechaUnica=2025-12-09
router.get('/transacciones', callSP_TRX_FACILITO);

module.exports = router;