import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const useSsl = String(process.env.DB_SSL || '').toLowerCase() === 'true';
const rejectUnauthorized =
  String(process.env.DB_SSL_REJECT_UNAUTHORIZED || 'true').toLowerCase() !== 'false';

const poolConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'kimura_spk',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0
};

if (useSsl) {
  poolConfig.ssl = {
    rejectUnauthorized
  };
}

const pool = mysql.createPool(poolConfig);

export async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✓ Terhubung ke database MySQL:', process.env.DB_NAME || 'kimura_spk');
    connection.release();
    return true;
  } catch (error) {
    console.error('✗ Gagal terhubung ke database MySQL:', error.message);
    return false;
  }
}

export default pool;
