import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createPool, Pool } from 'mysql2/promise';

export const DB_POOL = 'DB_POOL';

/**
 * เชื่อมต่อ MariaDB / MySQL ด้วย mysql2 (connection pool)
 * และสร้างตาราง todos อัตโนมัติถ้ายังไม่มี
 */
@Global()
@Module({
  providers: [
    {
      provide: DB_POOL,
      inject: [ConfigService],
      useFactory: async (config: ConfigService): Promise<Pool> => {
        const pool = createPool({
          host: config.get<string>('DB_HOST', 'localhost'),
          port: Number(config.get<string>('DB_PORT', '3306')),
          user: config.get<string>('DB_USER', 'todo_user'),
          password: config.get<string>('DB_PASSWORD', 'todo_password'),
          database: config.get<string>('DB_NAME', 'todo_db'),
          waitForConnections: true,
          connectionLimit: 10,
          charset: 'utf8mb4',
          timezone: 'Z',
        });

        await pool.query(`
          CREATE TABLE IF NOT EXISTS todos (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT,
            title VARCHAR(255) NOT NULL,
            completed TINYINT(1) NOT NULL DEFAULT 0,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (id)
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);

        return pool;
      },
    },
  ],
  exports: [DB_POOL],
})
export class DatabaseModule {}
