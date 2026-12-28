export function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`
  });
}

export function errorHandler(err, req, res, _next) {
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    console.error('[API Error]', err.code || err.name, err.message);
  } else {
    console.error('[API Error]', err);
  }

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'Data dengan kode atau nilai unik tersebut sudah terdaftar.',
      error: isProd ? undefined : err.message
    });
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(400).json({
      success: false,
      message: 'Referensi data relasi tidak valid.',
      error: isProd ? undefined : err.message
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 && isProd
      ? 'Terjadi kesalahan internal pada server.'
      : err.message || 'Terjadi kesalahan internal pada server.',
    error: isProd ? undefined : err.stack
  });
}
