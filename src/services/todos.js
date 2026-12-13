// requires npm install uuid
import { v4 as uuidv4 } from 'uuid'

export const ALLOWED_STATES = ['todo', 'doing', 'done']

export class AppError extends Error {
    constructor(status, error, message) {
        super(message)
        this.status = status
        this.error = error
    }
}

function createSeedTodos() {
    return [
        {
            id: uuidv4(),
            title: 'Study REST APIs',
            description: 'Read a dissertation by Roy Fielding',
            state: 'todo',
            dueDate: null,
            createdAt: Date.now(),
            updatedAt: Date.now()
        }
    ]
}

// simulate the database
let todos = createSeedTodos()

export function resetTodos() {
    todos = createSeedTodos()
}

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function validateState(state) {
    return ALLOWED_STATES.includes(state)
}

export function getAllTodos(state) {
    if (state !== undefined) {
        if (!validateState(state)) {
            throw new AppError(
                400,
                'Bad Request',
                `Query "state" must be one of: ${ALLOWED_STATES.join(', ')}`
            )
        }
        return todos.filter(anItem => anItem.state === state)
    }

    return todos
}

export function getTodoById(id) {
    return todos.find(anItem => anItem.id === id)
}

export function createTodo(body) {
    if (!isPlainObject(body) || Object.keys(body).length === 0) {
        throw new AppError(
            400,
            'Bad Request',
            'Request body must be a non-empty JSON object'
        )
    }

    const { title, description, state, dueDate } = body

    if (title === undefined || title === null || String(title).trim() === '') {
        throw new AppError(
            400,
            'Bad Request',
            'Field "title" is required and must be a non-empty string'
        )
    }

    if (typeof title !== 'string') {
        throw new AppError(
            400,
            'Bad Request',
            'Field "title" must be a string'
        )
    }

    const resolvedState = state === undefined ? 'todo' : state
    if (!validateState(resolvedState)) {
        throw new AppError(
            400,
            'Bad Request',
            `Field "state" must be one of: ${ALLOWED_STATES.join(', ')}`
        )
    }

    if (description !== undefined && description !== null && typeof description !== 'string') {
        throw new AppError(
            400,
            'Bad Request',
            'Field "description" must be a string'
        )
    }

    const now = Date.now()
    const newTodo = {
        id: uuidv4(),
        title: title.trim(),
        description: description === undefined || description === null ? '' : description,
        state: resolvedState,
        dueDate: dueDate === undefined ? null : dueDate,
        createdAt: now,
        updatedAt: now
    }

    todos.push(newTodo)
    return newTodo
}

export function updateTodo(id, body) {
    if (!isPlainObject(body) || Object.keys(body).length === 0) {
        throw new AppError(
            400,
            'Bad Request',
            'Request body must be a non-empty JSON object with fields to update'
        )
    }

    const index = todos.findIndex(anItem => anItem.id === id)
    if (index === -1) {
        throw new AppError(
            404,
            'Not Found',
            `Todo with id "${id}" was not found`
        )
    }

    const updates = { ...body }
    delete updates.id
    delete updates.createdAt

    if (updates.title !== undefined) {
        if (typeof updates.title !== 'string' || updates.title.trim() === '') {
            throw new AppError(
                400,
                'Bad Request',
                'Field "title" must be a non-empty string'
            )
        }
        updates.title = updates.title.trim()
    }

    if (updates.state !== undefined && !validateState(updates.state)) {
        throw new AppError(
            400,
            'Bad Request',
            `Field "state" must be one of: ${ALLOWED_STATES.join(', ')}`
        )
    }

    if (
        updates.description !== undefined &&
        updates.description !== null &&
        typeof updates.description !== 'string'
    ) {
        throw new AppError(
            400,
            'Bad Request',
            'Field "description" must be a string'
        )
    }

    const updated = {
        ...todos[index],
        ...updates,
        updatedAt: Date.now()
    }

    todos[index] = updated
    return updated
}

export function deleteTodo(id) {
    const index = todos.findIndex(anItem => anItem.id === id)

    if (index === -1) {
        throw new AppError(
            404,
            'Not Found',
            `Todo with id "${id}" was not found`
        )
    }

    todos.splice(index, 1)
}

export function clearTodos() {
    todos = []
}

// Header includes description because each data row contains it.
export function toCsv(todos) {
    return [
        [
            "id",
            "title",
            "description",
            "state",
            "createdAt",
            "updatedAt"
        ],
        ...todos.map(item => [
            item.id,
            "\"" + item.title + "\"",
            "\"" + item.description + "\"",
            item.state,
            item.createdAt,
            item.updatedAt
        ])
    ].map(e => e.join(",")).join("\n")
}
