import './setup-env.js'

import { describe, test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'

import {
    AppError,
    getAllTodos,
    getTodoById,
    createTodo,
    updateTodo,
    deleteTodo,
    clearTodos,
    resetTodos,
    toCsv
} from '../src/services/todos.js'

beforeEach(() => {
    resetTodos()
})

describe('Todo Service Tests', () => {
    test('getAllTodos should return an array of todos', () => {
        const todos = getAllTodos()
        assert.ok(Array.isArray(todos))
        assert.ok(todos.length >= 1)
        assert.ok(todos.some(todo => todo.title === 'Study REST APIs'))
    })

    test('Should find todo by ID', () => {
        const todos = getAllTodos()
        const todo = getTodoById(todos[0].id)
        assert.deepStrictEqual(todo, todos[0])
    })

    test('Should return undefined for non-existing todo ID', () => {
        const todo = getTodoById('non-existing-id')
        assert.equal(todo, undefined)
    })

    test('getAllTodos should filter by state', () => {
        createTodo({ title: 'In progress item', state: 'doing' })
        const doing = getAllTodos('doing')
        assert.equal(doing.length, 1)
        assert.equal(doing[0].state, 'doing')
    })

    test('getAllTodos should throw 400 for invalid state filter', () => {
        assert.throws(
            () => getAllTodos('archived'),
            (err) => err instanceof AppError && err.status === 400
        )
    })

    test('createTodo should add a todo with default state todo', () => {
        const created = createTodo({ title: 'Write tests' })
        assert.equal(created.title, 'Write tests')
        assert.equal(created.state, 'todo')
        assert.equal(created.dueDate, null)
        assert.ok(created.id)
        assert.ok(created.createdAt)
        assert.ok(created.updatedAt)
    })

    test('createTodo should throw 400 when title is missing', () => {
        assert.throws(
            () => createTodo({ state: 'todo' }),
            (err) => err instanceof AppError && err.status === 400
        )
    })

    test('createTodo should throw 400 for invalid state', () => {
        assert.throws(
            () => createTodo({ title: 'Bad state', state: 'archived' }),
            (err) => err instanceof AppError && err.status === 400
        )
    })

    test('updateTodo should change state', () => {
        const created = createTodo({ title: 'To update' })
        const updated = updateTodo(created.id, { state: 'doing' })
        assert.equal(updated.state, 'doing')
        assert.equal(updated.title, 'To update')
        assert.ok(updated.updatedAt >= created.updatedAt)
    })

    test('updateTodo should throw 404 for missing id', () => {
        assert.throws(
            () => updateTodo('missing', { state: 'doing' }),
            (err) => err instanceof AppError && err.status === 404
        )
    })

    test('deleteTodo should remove a todo', () => {
        const created = createTodo({ title: 'To delete' })
        deleteTodo(created.id)
        assert.equal(getTodoById(created.id), undefined)
    })

    test('clearTodos should remove all todos', () => {
        clearTodos()
        assert.equal(getAllTodos().length, 0)
    })

    test('toCsv should include a header and quoted title', () => {
        const csv = toCsv(getAllTodos())
        const [header, row] = csv.split('\n')
        assert.equal(header, 'id,title,description,state,createdAt,updatedAt')
        assert.match(row, /"Study REST APIs"/)
    })
})
