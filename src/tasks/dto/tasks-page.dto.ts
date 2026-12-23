import { ApiProperty } from '@nestjs/swagger';
import { Task } from '../task.entity';

export class TasksPageDto {
  @ApiProperty({ type: Task, isArray: true })
  data!: Task[];

  @ApiProperty({ example: 25 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 10 })
  limit!: number;

  @ApiProperty({ example: 3 })
  totalPages!: number;
}
