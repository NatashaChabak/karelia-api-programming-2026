import { describe, test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'

import app from '../src/app.js'
import { resetTodos } from '../src/services/todos.js'

beforeEach(() => {
    resetTodos()
})

describe('GET /', () => {
    test('responds with 200 and running status', async () => {
        const res = await request(app)
            .get('/')
            .expect('Content-Type', /json/i)
            .expect(200)
        assert.equal(res.body.status, 'running')
    })
})

describe('GET /todos', () => {
    test('responds with 200 and JSON array', async () => {
        const res = await request(app)
            .get('/todos')
            .expect('Content-Type', /json/i)
            .expect(200)
        assert.ok(Array.isArray(res.body))
    })

    test('responds with 400 for invalid state query', async () => {
        await request(app)
            .get('/todos?state=archived')
            .expect(400)
    })

    test('responds with text/csv when Accept is text/csv', async () => {
        const res = await request(app)
            .get('/todos?state=todo')
            .set('Accept', 'text/csv')
            .expect('Content-Type', /text\/csv/)
            .expect(200)
        assert.match(res.text, /^id,title,description,state,createdAt,updatedAt/)
        assert.match(res.text, /Study REST APIs/)
    })
})

describe('GET /todos/:id', () => {
    test('responds with 200 for an existing todo', async () => {
        const list = await request(app).get('/todos').expect(200)
        const first = list.body[0]
        const res = await request(app)
            .get(`/todos/${first.id}`)
            .expect(200)
        assert.deepStrictEqual(res.body, first)
    })

    test('responds with 404 for non-existing todo', async () => {
        await request(app)
            .get('/todos/10101')
            .expect(404)
    })
})

describe('POST /todos', () => {
    test('responds with 201 and the created todo', async () => {
        const res = await request(app)
            .post('/todos')
            .send({
                title: 'Finish weekly assignment',
                description: 'The current assignment is nr 4',
                state: 'todo'
            })
            .expect(201)
        assert.equal(res.body.title, 'Finish weekly assignment')
        assert.equal(res.body.state, 'todo')
        assert.ok(res.body.id)
        assert.ok(res.body.createdAt)
        assert.ok(res.body.updatedAt)
    })

    test('responds with 400 when title is missing', async () => {
        await request(app)
            .post('/todos')
            .send({ state: 'todo' })
            .expect(400)
    })
})

describe('PUT /todos/:id', () => {
    test('responds with 200 and updated todo', async () => {
        const created = await request(app)
            .post('/todos')
            .send({ title: 'Update me', state: 'todo' })
            .expect(201)

        const res = await request(app)
            .put(`/todos/${created.body.id}`)
            .send({ state: 'doing' })
            .expect(200)
        assert.equal(res.body.state, 'doing')
        assert.equal(res.body.title, 'Update me')
    })
})

describe('DELETE /todos/:id', () => {
    test('responds with 204', async () => {
        const created = await request(app)
            .post('/todos')
            .send({ title: 'Delete me' })
            .expect(201)

        await request(app)
            .delete(`/todos/${created.body.id}`)
            .expect(204)
    })
})

describe('DELETE /todos', () => {
    test('responds with 204 and empties the list', async () => {
        await request(app).delete('/todos').expect(204)
        const res = await request(app).get('/todos').expect(200)
        assert.deepStrictEqual(res.body, [])
    })
})
