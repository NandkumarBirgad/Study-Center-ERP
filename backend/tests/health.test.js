import request from 'supertest';
import app from '../server.js';

describe('Health Check', () => {
  it('should return 200 OK with status', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('status', 'OK');
  });
});


