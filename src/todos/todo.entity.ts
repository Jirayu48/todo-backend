import { ApiProperty } from '@nestjs/swagger';

export class Todo {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'อ่านหนังสือ' })
  title!: string;

  @ApiProperty({ example: false })
  completed!: boolean;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
