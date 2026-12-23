import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './task.entity';
import { TaskPriority, TaskStatus } from './task.enums';
import { TasksPageDto } from './dto/tasks-page.dto';

@Injectable()
export class TasksService {
  private readonly tasks: Task[] = [];
  private nextId = 1;

  create(createTaskDto: CreateTaskDto): Task {
    const now = new Date().toISOString();
    const task: Task = {
      id: this.nextId++,
      title: createTaskDto.title,
      description: createTaskDto.description ?? '',
      status: createTaskDto.status ?? TaskStatus.TODO,
      priority: createTaskDto.priority ?? TaskPriority.MEDIUM,
      createdAt: now,
      updatedAt: now,
    };
    this.tasks.push(task);
    return task;
  }

  findAll(query: QueryTasksDto): TasksPageDto {
    const normalizedSearch = query.search?.trim().toLocaleLowerCase();
    const filteredTasks = this.tasks.filter((task) => {
      const matchesStatus = !query.status || task.status === query.status;
      const matchesPriority = !query.priority || task.priority === query.priority;
      const matchesSearch =
        !normalizedSearch ||
        task.title.toLocaleLowerCase().includes(normalizedSearch) ||
        task.description.toLocaleLowerCase().includes(normalizedSearch);
      return matchesStatus && matchesPriority && matchesSearch;
    });

    const start = (query.page - 1) * query.limit;
    return {
      data: filteredTasks.slice(start, start + query.limit),
      total: filteredTasks.length,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(filteredTasks.length / query.limit),
    };
  }

  findOne(id: number): Task {
    const task = this.tasks.find((candidate) => candidate.id === id);
    if (!task) {
      throw new NotFoundException(`Task with id ${id} was not found`);
    }
    return task;
  }

  update(id: number, updateTaskDto: UpdateTaskDto): Task {
    const task = this.findOne(id);
    Object.assign(task, updateTaskDto, { updatedAt: new Date().toISOString() });
    return task;
  }

  remove(id: number): void {
    const index = this.tasks.findIndex((candidate) => candidate.id === id);
    if (index === -1) {
      throw new NotFoundException(`Task with id ${id} was not found`);
    }
    this.tasks.splice(index, 1);
  }
}
