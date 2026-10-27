/**
 * Conexión a PostgreSQL.
 * Se usa un "Pool" (grupo de conexiones) que se comparte en toda la API.
 * Para hacer una consulta:  const resultado = await db.query('SELECT ...', [valores]);
 */
const { Pool } = require('pg');

const db = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

module.exports = db;
