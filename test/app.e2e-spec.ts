import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp, configureSwagger } from '../src/configure-app';

describe('Tasks API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    configureSwagger(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates, reads, updates, filters, paginates, and deletes tasks', async () => {
    const createdResponse = await request(app.getHttpServer())
      .post('/tasks')
      .send({
        title: 'Build API',
        description: 'NestJS workshop task',
        priority: 'HIGH',
      })
      .expect(201);
    const id = createdResponse.body.id as number;
    expect(createdResponse.body.status).toBe('TODO');

    await request(app.getHttpServer())
      .get(`/tasks/${id}`)
      .expect(200)
      .expect(({ body }) => expect(body.title).toBe('Build API'));

    await request(app.getHttpServer())
      .patch(`/tasks/${id}`)
      .send({ status: 'COMPLETED' })
      .expect(200)
      .expect(({ body }) => expect(body.status).toBe('COMPLETED'));

    await request(app.getHttpServer())
      .get('/tasks?page=1&limit=1&status=COMPLETED&priority=HIGH&search=workshop')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          total: 1,
          page: 1,
          limit: 1,
          totalPages: 1,
        });
        expect(body.data[0].id).toBe(id);
      });

    await request(app.getHttpServer()).delete(`/tasks/${id}`).expect(204);
    await request(app.getHttpServer()).get(`/tasks/${id}`).expect(404);
  });

  it('validates request bodies and query parameters', async () => {
    await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: '', extra: 'not allowed' })
      .expect(400);

    await request(app.getHttpServer()).get('/tasks?page=0').expect(400);
  });

  it('serves Swagger UI and OpenAPI JSON', async () => {
    await request(app.getHttpServer()).get('/api/docs').expect(200);
    await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200)
      .expect(({ body }) => expect(body.paths['/tasks']).toBeDefined());
  });
});
