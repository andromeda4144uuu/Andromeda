// test-login.js — проверяет логин/пароль так же, как это делает сервер
import { readFileSync } from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { verifyMaterial } from './lib/admin-password.ts';

const record = JSON.parse(
  readFileSync(path.join(process.cwd(), 'data', 'admin-credentials.json'), 'utf8'),
);

console.log('Длина usernameHash:', String(record.usernameHash).trim().length, '(должно быть 64)');
console.log('Длина passwordSalt:', String(record.passwordSalt).trim().length, '(должно быть 32)');
console.log('Длина passwordHash:', String(record.passwordHash).trim().length, '(должно быть 128)');

const material = {
  username: record.usernameHash,
  salt: record.passwordSalt,
  hashHex: record.passwordHash,
};

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((r) => rl.question(q, r));

const username = await ask('Логин: ');
const password = await ask('Пароль: ');
rl.close();

const ok = verifyMaterial(username, password, material);
console.log(ok ? '✅ OK: эта пара логин/пароль совпадает с файлом' : '❌ FAIL: не совпадает');
