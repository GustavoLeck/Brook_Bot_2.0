const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
	connectionString: process.env.DB_URL,
	ssl: {
		require: true,
		rejectUnauthorized: false,
	},
});

pool.on('error', (err) => {
	console.error('Erro inesperado no pool do Postgres:', err);
});

module.exports = pool;