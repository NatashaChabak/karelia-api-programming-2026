import './setup-env.js'

import { describe, test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'

import app from '../src/app.js'
import { resetTodos } from '../src/services/todos.js'
import { resetAuthState } from '../src/services/auth.js'

async function login(agent) {
    const res = await agent
        .post('/auth')
        .send({ username: 'jk', password: 'sala' })
        .expect(200)
    return res.body.access_token
}

beforeEach(() => {
    resetTodos()
    resetAuthState()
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

describe('Auth', () => {
    test('login returns access token and sets refresh cookie', async () => {
        const res = await request(app)
            .post('/auth')
            .send({ username: 'jk', password: 'sala' })
            .expect(200)
        assert.ok(res.body.access_token)
        assert.equal(res.body.token_type, 'Bearer')
        assert.equal(res.body.expires_in, 900)
        assert.match(res.headers['set-cookie']?.[0] || '', /refresh_token=/)
    })

    test('login rejects invalid credentials', async () => {
        await request(app)
            .post('/auth')
            .send({ username: 'jk', password: 'wrong' })
            .expect(401)
    })

    test('refresh returns a new access token', async () => {
        const agent = request.agent(app)
        await login(agent)
        const res = await agent.post('/auth/refresh').expect(200)
        assert.ok(res.body.access_token)
    })

    test('logout invalidates refresh token', async () => {
        const agent = request.agent(app)
        await login(agent)
        await agent.post('/auth/logout').expect(200)
        await agent.post('/auth/refresh').expect(401)
    })
})

describe('GET /todos', () => {
    test('responds with 401 without access token', async () => {
        await request(app).get('/todos').expect(401)
    })

    test('responds with 200 and JSON array', async () => {
        const agent = request.agent(app)
        const token = await login(agent)
        const res = await agent
            .get('/todos')
            .set('Authorization', `Bearer ${token}`)
            .expect('Content-Type', /json/i)
            .expect(200)
        assert.ok(Array.isArray(res.body))
    })

    test('responds with 400 for invalid state query', async () => {
        const agent = request.agent(app)
        const token = await login(agent)
        await agent
            .get('/todos?state=archived')
            .set('Authorization', `Bearer ${token}`)
            .expect(400)
    })

    test('responds with text/csv when Accept is text/csv', async () => {
        const agent = request.agent(app)
        const token = await login(agent)
        const res = await agent
            .get('/todos?state=todo')
            .set('Authorization', `Bearer ${token}`)
            .set('Accept', 'text/csv')
            .expect('Content-Type', /text\/csv/)
            .expect(200)
        assert.match(res.text, /^id,title,description,state,createdAt,updatedAt/)
        assert.match(res.text, /Study REST APIs/)
    })
})

describe('GET /todos/:id', () => {
    test('responds with 200 for an existing todo', async () => {
        const agent = request.agent(app)
        const token = await login(agent)
        const list = await agent
            .get('/todos')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)
        const first = list.body[0]
        const res = await agent
            .get(`/todos/${first.id}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(200)
        assert.deepStrictEqual(res.body, first)
    })

    test('responds with 404 for non-existing todo', async () => {
        const agent = request.agent(app)
        const token = await login(agent)
        await agent
            .get('/todos/10101')
            .set('Authorization', `Bearer ${token}`)
            .expect(404)
    })
})

describe('POST /todos', () => {
    test('responds with 201 and the created todo', async () => {
        const agent = request.agent(app)
        const token = await login(agent)
        const res = await agent
            .post('/todos')
            .set('Authorization', `Bearer ${token}`)
            .send({
                title: 'Finish weekly assignment',
                description: 'The current assignment is nr 4',
                state: 'todo'
            })
            .expect(201)
        assert.equal(res.body.title, 'Finish weekly assignment')
        assert.equal(res.body.state, 'todo')
        assert.ok(res.body.id)
    })

    test('responds with 400 when title is missing', async () => {
        const agent = request.agent(app)
        const token = await login(agent)
        await agent
            .post('/todos')
            .set('Authorization', `Bearer ${token}`)
            .send({ state: 'todo' })
            .expect(400)
    })
})

describe('PUT /todos/:id', () => {
    test('responds with 200 and updated todo', async () => {
        const agent = request.agent(app)
        const token = await login(agent)
        const created = await agent
            .post('/todos')
            .set('Authorization', `Bearer ${token}`)
            .send({ title: 'Update me', state: 'todo' })
            .expect(201)

        const res = await agent
            .put(`/todos/${created.body.id}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ state: 'doing' })
            .expect(200)
        assert.equal(res.body.state, 'doing')
        assert.equal(res.body.title, 'Update me')
    })
})

describe('DELETE /todos/:id', () => {
    test('responds with 204', async () => {
        const agent = request.agent(app)
        const token = await login(agent)
        const created = await agent
            .post('/todos')
            .set('Authorization', `Bearer ${token}`)
            .send({ title: 'Delete me' })
            .expect(201)

        await agent
            .delete(`/todos/${created.body.id}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(204)
    })
})

describe('DELETE /todos', () => {
    test('responds with 204 and empties the list', async () => {
        const agent = request.agent(app)
        const token = await login(agent)
        await agent
            .delete('/todos')
            .set('Authorization', `Bearer ${token}`)
            .expect(204)
        const res = await agent
            .get('/todos')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)
        assert.deepStrictEqual(res.body, [])
    })
})
