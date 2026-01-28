import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { prisma } from '../lib/prisma.js';

describe('Expenses API', () => {
  beforeAll(async () => {
    // Clean up test data
    await prisma.expense.deleteMany();
    await prisma.idempotencyKey.deleteMany();
  });

  afterAll(async () => {
    // Clean up and disconnect
    await prisma.expense.deleteMany();
    await prisma.idempotencyKey.deleteMany();
    await prisma.$disconnect();
  });

  describe('POST /api/expenses', () => {
    it('should create a new expense with valid data', async () => {
      const expense = {
        amount: 10050,
        category: 'food',
        description: 'Lunch at office',
        date: '2024-01-15',
      };

      const response = await request(app)
        .post('/api/expenses')
        .set('X-Idempotency-Key', crypto.randomUUID())
        .send(expense);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.amount).toBe(10050);
      expect(response.body.category).toBe('food');
      expect(response.body.description).toBe('Lunch at office');
    });

    it('should reject request without idempotency key', async () => {
      const expense = {
        amount: 10050,
        category: 'food',
        description: 'Test',
        date: '2024-01-15',
      };

      const response = await request(app)
        .post('/api/expenses')
        .send(expense);

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Idempotency-Key');
    });

    it('should return same response for duplicate idempotency key', async () => {
      const idempotencyKey = crypto.randomUUID();
      const expense = {
        amount: 5000,
        category: 'transport',
        description: 'Uber ride',
        date: '2024-01-15',
      };

      // First request
      const response1 = await request(app)
        .post('/api/expenses')
        .set('X-Idempotency-Key', idempotencyKey)
        .send(expense);

      expect(response1.status).toBe(201);

      // Duplicate request with same key
      const response2 = await request(app)
        .post('/api/expenses')
        .set('X-Idempotency-Key', idempotencyKey)
        .send(expense);

      expect(response2.status).toBe(201);
      expect(response2.body.id).toBe(response1.body.id);
    });

    it('should reject request with same key but different body', async () => {
      const idempotencyKey = crypto.randomUUID();

      // First request
      await request(app)
        .post('/api/expenses')
        .set('X-Idempotency-Key', idempotencyKey)
        .send({
          amount: 1000,
          category: 'food',
          description: 'First',
          date: '2024-01-15',
        });

      // Second request with same key but different body
      const response = await request(app)
        .post('/api/expenses')
        .set('X-Idempotency-Key', idempotencyKey)
        .send({
          amount: 2000,
          category: 'food',
          description: 'Different',
          date: '2024-01-15',
        });

      expect(response.status).toBe(409);
    });

    it('should reject invalid expense data', async () => {
      const invalidExpense = {
        amount: -100,
        category: 'invalid',
        description: '',
        date: 'not-a-date',
      };

      const response = await request(app)
        .post('/api/expenses')
        .set('X-Idempotency-Key', crypto.randomUUID())
        .send(invalidExpense);

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/expenses', () => {
    beforeAll(async () => {
      // Create test expenses
      await prisma.expense.createMany({
        data: [
          {
            amount: 5000,
            category: 'food',
            description: 'Breakfast',
            date: new Date('2024-01-10'),
          },
          {
            amount: 10000,
            category: 'transport',
            description: 'Taxi',
            date: new Date('2024-01-15'),
          },
          {
            amount: 15000,
            category: 'food',
            description: 'Dinner',
            date: new Date('2024-01-20'),
          },
        ],
      });
    });

    it('should return all expenses with total', async () => {
      const response = await request(app).get('/api/expenses');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('expenses');
      expect(response.body).toHaveProperty('total');
      expect(Array.isArray(response.body.expenses)).toBe(true);
    });

    it('should filter expenses by category', async () => {
      const response = await request(app)
        .get('/api/expenses')
        .query({ category: 'food' });

      expect(response.status).toBe(200);
      response.body.expenses.forEach((expense: { category: string }) => {
        expect(expense.category).toBe('food');
      });
    });

    it('should sort expenses by date descending', async () => {
      const response = await request(app)
        .get('/api/expenses')
        .query({ sort: 'date_desc' });

      expect(response.status).toBe(200);
      const dates = response.body.expenses.map((e: { date: string }) => new Date(e.date));
      for (let i = 1; i < dates.length; i++) {
        expect(dates[i - 1].getTime()).toBeGreaterThanOrEqual(dates[i].getTime());
      }
    });

    it('should calculate correct total for filtered expenses', async () => {
      const response = await request(app)
        .get('/api/expenses')
        .query({ category: 'food' });

      expect(response.status).toBe(200);
      const expectedTotal = response.body.expenses.reduce(
        (sum: number, e: { amount: number }) => sum + e.amount,
        0
      );
      expect(response.body.total).toBe(expectedTotal);
    });
  });

  describe('Health check', () => {
    it('should return ok status', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
    });
  });
});
