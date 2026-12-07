const mysql = require('mysql2/promise');

async function createTable() {
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT),
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DBNAME,
    ssl: { rejectUnauthorized: false },
  });
  console.log('Подключено к БД');

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS site_content (
      id VARCHAR(20) PRIMARY KEY,
      payload JSON NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log('Таблица site_content успешно создана!');

  await connection.end();
}

createTable().catch(err => {
  console.error('Ошибка:', err.message);
  process.exit(1);
});
