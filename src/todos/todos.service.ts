import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { DB_POOL } from '../database/database.module';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { Todo } from './todo.entity';

interface TodoRow extends RowDataPacket {
  id: number;
  title: string;
  completed: number;
  created_at: Date;
  updated_at: Date;
}

const toTodo = (row: TodoRow): Todo => ({
  id: row.id,
  title: row.title,
  completed: Boolean(row.completed),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

@Injectable()
export class TodosService {
  constructor(@Inject(DB_POOL) private readonly db: Pool) {}

  async findAll(): Promise<Todo[]> {
    const [rows] = await this.db.query<TodoRow[]>(
      'SELECT * FROM todos ORDER BY created_at DESC, id DESC',
    );
    return rows.map(toTodo);
  }

  async findOne(id: number): Promise<Todo> {
    const [rows] = await this.db.execute<TodoRow[]>('SELECT * FROM todos WHERE id = ?', [id]);
    if (rows.length === 0) {
      throw new NotFoundException(`ไม่พบ Todo id ${id}`);
    }
    return toTodo(rows[0]);
  }

  async create(dto: CreateTodoDto): Promise<Todo> {
    const [result] = await this.db.execute<ResultSetHeader>(
      'INSERT INTO todos (title) VALUES (?)',
      [dto.title],
    );
    return this.findOne(result.insertId);
  }

  async update(id: number, dto: UpdateTodoDto): Promise<Todo> {
    const fields: string[] = [];
    const values: (string | number)[] = [];

    if (dto.title !== undefined) {
      fields.push('title = ?');
      values.push(dto.title);
    }
    if (dto.completed !== undefined) {
      fields.push('completed = ?');
      values.push(dto.completed ? 1 : 0);
    }
    if (fields.length === 0) {
      throw new BadRequestException('ต้องส่ง title หรือ completed อย่างน้อย 1 ค่า');
    }

    await this.findOne(id); // 404 ถ้าไม่มี
    await this.db.execute(`UPDATE todos SET ${fields.join(', ')} WHERE id = ?`, [...values, id]);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const [result] = await this.db.execute<ResultSetHeader>('DELETE FROM todos WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      throw new NotFoundException(`ไม่พบ Todo id ${id}`);
    }
  }
}
