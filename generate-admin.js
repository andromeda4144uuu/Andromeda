// generate-admin.js
import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import readline from 'readline';
import { hashPassword, hashUsername } from './lib/admin-password.ts';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askQuestion(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function main() {
  try {
    const username = await askQuestion('Введите логин админа: ');
    const password = await askQuestion('Введите пароль админа: ');

    if (!username || !password) {
      console.error('Логин и пароль обязательны!');
      process.exit(1);
    }

    const salt = randomBytes(16).toString('hex');
    const record = {
      usernameHash: hashUsername(username.trim()),
      passwordSalt: salt,
      passwordHash: hashPassword(password.trim(), salt),
      updatedAt: new Date().toISOString()
    };

    const dir = path.join(process.cwd(), 'data');
    await mkdir(dir, { recursive: true });
    const filePath = path.join(dir, 'admin-credentials.json');
    
    await writeFile(filePath, JSON.stringify(record, null, 2), 'utf8');
    console.log(`✅ Файл успешно создан: \${filePath}`);
    console.log('Теперь можешь брать из него хэши для хардкода.');
    
  } catch (err) {
    console.error('❌ Ошибка:', err.message);
  } finally {
    rl.close();
  }
}

main();
