import { ApiProperty } from '@nestjs/swagger';
import { TaskPriority, TaskStatus } from './task.enums';

export class Task {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Prepare lesson' })
  title!: string;

  @ApiProperty({ example: 'Write the REST API lesson outline' })
  description!: string;

  @ApiProperty({ enum: TaskStatus, example: TaskStatus.TODO })
  status!: TaskStatus;

  @ApiProperty({ enum: TaskPriority, example: TaskPriority.MEDIUM })
  priority!: TaskPriority;

  @ApiProperty({ example: '2026-12-23T10:00:00.000Z', format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ example: '2026-12-23T10:00:00.000Z', format: 'date-time' })
  updatedAt!: string;
}
