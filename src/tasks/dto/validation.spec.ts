import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { CreateTaskDto } from './create-task.dto';
import { QueryTasksDto } from './query-tasks.dto';
import { TaskStatus } from '../task.enums';

describe('DTO validation', () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });

  it('rejects invalid create data and unknown fields', async () => {
    await expect(
      pipe.transform(
        { title: '', status: 'invalid' },
        { type: 'body', metatype: CreateTaskDto },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      pipe.transform(
        { title: 'Valid title', unexpected: true },
        { type: 'body', metatype: CreateTaskDto },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('transforms pagination query values and rejects invalid filters', async () => {
    const query = await pipe.transform(
      { page: '2', limit: '5', status: TaskStatus.IN_PROGRESS },
      { type: 'query', metatype: QueryTasksDto },
    );
    expect(query).toMatchObject({
      page: 2,
      limit: 5,
      status: TaskStatus.IN_PROGRESS,
    });

    await expect(
      pipe.transform(
        { page: '0', priority: 'URGENT' },
        { type: 'query', metatype: QueryTasksDto },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
