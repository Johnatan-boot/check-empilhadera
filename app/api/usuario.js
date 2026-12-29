import mysql from 'mysql2/promise'; import bcrypt from 'bcryptjs';
const [login, senha, papel = 'operador'] = process.argv.slice(2);
if (!login || !senha || senha.length < 8) throw new Error('uso: npm run usuario -- login senha(8+) gestor|operador');
const db = await mysql.createConnection(process.env.DATABASE_URL);
await db.execute('REPLACE INTO usuarios VALUES(?,?,?)', [login, await bcrypt.hash(senha, 12), papel]);
await db.end();
