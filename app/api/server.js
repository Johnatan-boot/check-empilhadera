import Fastify from 'fastify'; import jwt from '@fastify/jwt'; import cors from '@fastify/cors';
import limite from '@fastify/rate-limit'; import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs'; import { randomUUID } from 'node:crypto';

const DATABASE_URL = process.env.DATABASE_URL || process.env.MYSQL_ADDON_URI;
const { JWT_SECRET, ORIGENS = '', PORT = 3000 } = process.env;
if (!DATABASE_URL || !JWT_SECRET || JWT_SECRET.length < 32) throw new Error('Configure o .env');
const db = mysql.createPool({ uri: DATABASE_URL, connectionLimit: Number(process.env.DB_POOL) || 2 });
const app = Fastify({ logger: true, trustProxy: 1, bodyLimit: 8 * 1024 * 1024 });
await app.register(cors, { origin: ORIGENS.split(','), methods: ['GET','POST','PUT','PATCH','DELETE'], maxAge: 86400 });
await app.register(jwt, { secret: JWT_SECRET, sign: { expiresIn: '7d' } });
await app.register(limite, { global: false });

const COL = ['frota','fichas','os','vistos','lib','pessoas','docs','cfg'];
const OPERADOR_GRAVA = ['fichas','os','vistos'];
const nega = (r) => r.code(403).send({ erro: 'sem permissão' });
const auth = async (q) => q.jwtVerify();
const valida = { schema: { params: { type: 'object', properties: {
  col: { enum: COL }, id: { type: 'string', maxLength: 100 } } } }, onRequest: auth };
const objeto = { ...valida, schema: { ...valida.schema, body: { type: 'object' } } };
const podeGravar = (q) => q.user.papel === 'gestor' || OPERADOR_GRAVA.includes(q.params.col);

app.get('/saude', async () => { await db.query('SELECT 1'); return { ok: true }; });

app.post('/login', { config: { rateLimit: { max: 10, timeWindow: '1 minute' } }, schema: { body: {
  type: 'object', required: ['login','senha'],
  properties: { login: { type: 'string' }, senha: { type: 'string', maxLength: 72 } } } } }, async (q, r) => {
  const [[u]] = await db.execute('SELECT * FROM usuarios WHERE login=?', [q.body.login]);
  if (!u || !(await bcrypt.compare(q.body.senha, u.hash))) return r.code(401).send({ erro: 'login inválido' });
  return { token: app.jwt.sign({ login: u.login, papel: u.papel }), papel: u.papel };
});

app.get('/col/:col', valida, async (q, r) => {
  if (q.params.col === 'docs' && q.user.papel !== 'gestor') return [];
  const n = Math.min(Math.max(parseInt(q.query.limit) || 1000, 1), 1000);
  const [l] = await db.query(`SELECT id,dados FROM documentos WHERE colecao=? ORDER BY ts DESC,id LIMIT ${n}`, [q.params.col]);
  return l;
});
app.get('/col/:col/:id', valida, async (q, r) => {
  if (q.params.col === 'docs' && q.user.papel !== 'gestor') return nega(r);
  const [[d]] = await db.execute('SELECT dados FROM documentos WHERE colecao=? AND id=?', [q.params.col, q.params.id]);
  return d ?? { dados: null };
});
app.put('/col/:col/:id', objeto, async (q, r) => {
  if (!podeGravar(q)) return nega(r);
  await db.execute('INSERT INTO documentos(colecao,id,dados) VALUES(?,?,?) AS n ON DUPLICATE KEY UPDATE dados=n.dados',
    [q.params.col, q.params.id, JSON.stringify(q.body)]);
  return { ok: true };
});
app.patch('/col/:col/:id', objeto, async (q, r) => {
  if (!podeGravar(q)) return nega(r);
  const chave = [q.params.col, q.params.id];
  const c = await db.getConnection();
  try {
    await c.beginTransaction();
    const [[d]] = await c.execute('SELECT dados FROM documentos WHERE colecao=? AND id=? FOR UPDATE', chave);
    if (!d) { await c.rollback(); return r.code(404).send({ erro: 'não existe' }); }
    await c.execute('UPDATE documentos SET dados=? WHERE colecao=? AND id=?', [JSON.stringify({ ...d.dados, ...q.body }), ...chave]);
    await c.commit(); return { ok: true };
  } catch (e) { await c.rollback(); throw e; } finally { c.release(); }
});
app.delete('/col/:col/:id', valida, async (q, r) => {
  if (q.user.papel !== 'gestor') return nega(r);
  await db.execute('DELETE FROM documentos WHERE colecao=? AND id=?', [q.params.col, q.params.id]);
  return { ok: true };
});

app.post('/usuarios', { onRequest: auth, schema: { body: { type: 'object', required: ['login','senha','papel'], properties: {
  login: { type: 'string', pattern: '^[a-z0-9._-]{3,60}$' }, senha: { type: 'string', minLength: 8, maxLength: 72 },
  papel: { enum: ['gestor','operador'] } } } } }, async (q, r) => {
  if (q.user.papel !== 'gestor') return nega(r);
  const { login, senha, papel } = q.body;
  try { await db.execute('INSERT INTO usuarios VALUES(?,?,?)', [login, await bcrypt.hash(senha, 12), papel]); }
  catch (e) { if (e.code === 'ER_DUP_ENTRY') return r.code(409).send({ erro: 'já existe' }); throw e; }
  return r.code(201).send({ ok: true });
});

app.put('/usuarios/:login', { onRequest: auth, schema: { body: { type: 'object', required: ['senha','papel'], properties: {
  senha: { type: 'string', minLength: 8, maxLength: 72 }, papel: { enum: ['gestor','operador'] } } } } }, async (q, r) => {
  if (q.user.papel !== 'gestor') return nega(r);
  const { senha, papel } = q.body, { login } = q.params;
  if (login.toLowerCase() === q.user.login.toLowerCase() && papel !== 'gestor') return r.code(400).send({ erro: 'não rebaixe o próprio acesso' });
  const [x] = await db.execute('UPDATE usuarios SET hash=?, papel=? WHERE login=?', [await bcrypt.hash(senha, 12), papel, login]);
  return x.affectedRows ? { ok: true } : r.code(404).send({ erro: 'não existe' });
});

const TIPOS = ['image/jpeg','application/pdf'];
app.addContentTypeParser(TIPOS, { parseAs: 'buffer' }, (q, b, fim) => fim(null, b));
app.post('/anexos', { onRequest: auth }, async (q, r) => {
  if (!Buffer.isBuffer(q.body)) return r.code(415).send({ erro: 'tipo não aceito' });
  const id = randomUUID();
  await db.execute('INSERT INTO anexos VALUES(?,?,?,?)', [id, q.headers['content-type'], q.body, q.user.login]);
  return { id };
});
app.get('/anexos/:id', { onRequest: auth }, async (q, r) => {
  if (q.user.papel !== 'gestor') {
    const [[x]] = await db.execute("SELECT 1 FROM documentos WHERE colecao='docs' AND JSON_SEARCH(dados,'one',?) IS NOT NULL LIMIT 1", [q.params.id]);
    if (x) return nega(r);
  }
  const [[a]] = await db.execute('SELECT tipo,bytes FROM anexos WHERE id=?', [q.params.id]);
  if (!a) return r.code(404).send();
  return r.type(a.tipo).header('x-content-type-options', 'nosniff').send(a.bytes);
});
app.delete('/anexos/:id', { onRequest: auth }, async (q, r) => {
  if (q.user.papel !== 'gestor') return nega(r);
  await db.execute('DELETE FROM anexos WHERE id=?', [q.params.id]); return { ok: true };
});
await app.listen({ port: Number(PORT), host: '0.0.0.0' });
