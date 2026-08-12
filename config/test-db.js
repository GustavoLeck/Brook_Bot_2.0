// config/test-db.js
const pool = require('./db');

(async () => {
	try {
		const result = await pool.query('SELECT NOW()');
		console.log('Conexão com o banco funcionando! Hora do servidor:', result.rows[0].now);
	} catch (error) {
		console.error('Falha ao conectar no banco:', error);
	} finally {
		await pool.end();
	}
})();