/**
 * Middleware: 404 Not Found handler
 */
export function notFoundHandler(req, res, next) {
  return res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`
  });
}

/**
 * Middleware: Global error handler (500)
 */
export function errorHandler(err, req, res, next) {
  console.error('⚠ Error:', err.message);

  // Handle MySQL duplicate entry
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'Data dengan nilai unik tersebut sudah ada (duplikasi)',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }

  // Handle MySQL foreign key constraint
  if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(409).json({
      success: false,
      message: 'Operasi gagal karena ketergantungan data terkait (foreign key constraint)',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }

  // Handle validation / calculation errors
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  }

  // Generic 500 error
  return res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan internal pada server',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
}
