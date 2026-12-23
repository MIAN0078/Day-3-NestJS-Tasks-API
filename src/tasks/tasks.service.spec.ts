import { NotFoundException } from '@nestjs/common';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { TaskPriority, TaskStatus } from './task.enums';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(() => {
    service = new TasksService();
  });

  it('creates and retrieves a task with defaults and timestamps', () => {
    const created = service.create({ title: 'Write tests' });

    expect(created).toMatchObject({
      id: 1,
      title: 'Write tests',
      description: '',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
    });
    expect(Number.isNaN(Date.parse(created.createdAt))).toBe(false);
    expect(service.findOne(created.id)).toBe(created);
  });

  it('updates supplied fields and refreshes updatedAt', async () => {
    const created = service.create({ title: 'Old title' });
    await new Promise((resolve) => setTimeout(resolve, 2));
    const updated = service.update(created.id, { title: 'New title' });

    expect(updated.title).toBe('New title');
    expect(Date.parse(updated.updatedAt)).toBeGreaterThan(
      Date.parse(created.createdAt),
    );
  });

  it('deletes a task', () => {
    const created = service.create({ title: 'Delete me' });
    service.remove(created.id);
    expect(service.findAll(new QueryTasksDto()).total).toBe(0);
  });

  it('returns NotFoundException for missing reads, updates, and deletes', () => {
    expect(() => service.findOne(404)).toThrow(NotFoundException);
    expect(() => service.update(404, { title: 'Missing' })).toThrow(
      NotFoundException,
    );
    expect(() => service.remove(404)).toThrow(NotFoundException);
  });

  it('paginates results and filters by status and priority', () => {
    service.create({
      title: 'First task',
      status: TaskStatus.TODO,
      priority: TaskPriority.HIGH,
    });
    service.create({
      title: 'Second task',
      status: TaskStatus.COMPLETED,
      priority: TaskPriority.HIGH,
    });
    service.create({
      title: 'Third task',
      status: TaskStatus.TODO,
      priority: TaskPriority.LOW,
    });

    const page = service.findAll({ page: 1, limit: 1 });
    expect(page).toMatchObject({ total: 3, page: 1, limit: 1, totalPages: 3 });
    expect(page.data).toHaveLength(1);
    expect(
      service.findAll({
        page: 1,
        limit: 10,
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
      }).data.map((task) => task.title),
    ).toEqual(['First task']);
  });

  it('searches task titles and descriptions case-insensitively', () => {
    service.create({ title: 'NestJS', description: 'Build an API' });
    service.create({ title: 'Other work', description: 'review API docs' });
    service.create({ title: 'Unrelated' });

    expect(
      service.findAll({ page: 1, limit: 10, search: 'api' }).data.map(
        (task) => task.title,
      ),
    ).toEqual(['NestJS', 'Other work']);
  });

  it('returns empty data and zero pages when there are no matches', () => {
    const result = service.findAll({
      page: 1,
      limit: 10,
      status: TaskStatus.COMPLETED,
    });
    expect(result).toMatchObject({
      data: [],
      total: 0,
      totalPages: 0,
    });
  });
});
