const { sql, poolPromise } = require('../db');

// Función para mapear los parámetros de entrada del Stored Procedure
const callSP_TRX_FACILITO = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { 
            codigoProducto, fechaUnica, fechaInicio, fechaFin, 
            referencia, secSwitch, secAdquirente, numeroFactura
        } = req.query; // Usamos req.query para obtener parámetros GET

        const request = pool.request();

        // 1. Mapeo de Parámetros del SP
        request.input('CODIGO_PRODUCTO', sql.VarChar(10), codigoProducto);
        request.input('FECHA_UNICA', sql.Date, fechaUnica ? new Date(fechaUnica) : null);
        request.input('FECHA_INICIO', sql.Date, fechaInicio ? new Date(fechaInicio) : null);
        request.input('FECHA_FIN', sql.Date, fechaFin ? new Date(fechaFin) : null);
        
        // Parámetros opcionales, pueden ser null
        request.input('LG_REFERENCIA', sql.VarChar(19), referencia || null);
        request.input('LG_SEC_SWITCH', sql.VarChar(6), secSwitch || null);
        request.input('LG_SEC_ADQUIRENTE', sql.VarChar(12), secAdquirente || null);
        request.input('LG_NUMERO_FACTURA_BUSQUEDA', sql.VarChar(16), numeroFactura || null);

        // 2. Ejecución del Stored Procedure
        const result = await request.execute('SP_TRX_FACILITO_CONSULTA');

        // 3. Devolver los resultados en formato JSON
        if (result.recordset.length > 0) {
            res.json(result.recordset);
        } else {
            res.status(200).json([]); // Devolver un array vacío si no hay resultados
        }

    } catch (err) {
        console.error("Error al ejecutar el SP:", err);
        res.status(500).send({ message: "Error interno del servidor al consultar transacciones.", error: err.message });
    }
};

module.exports = {
    callSP_TRX_FACILITO
};