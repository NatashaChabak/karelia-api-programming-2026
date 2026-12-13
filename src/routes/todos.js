import express from 'express'

import {
    AppError,
    getAllTodos,
    getTodoById,
    createTodo,
    updateTodo,
    deleteTodo,
    clearTodos
} from '../services/todos.js'

const router = express.Router()

function sendError(res, err) {
    if (err instanceof AppError) {
        return res.status(err.status).json({
            error: err.error,
            message: err.message
        })
    }
    throw err
}

router.post('/', (req, res) => {
    try {
        const newTodo = createTodo(req.body)
        return res.status(201).json(newTodo)
    } catch (err) {
        return sendError(res, err)
    }
})

router.get('/', (req, res) => {
    try {
        const todos = getAllTodos(req.query.state)
        return res.status(200).json(todos)
    } catch (err) {
        return sendError(res, err)
    }
})

router.get('/:id', (req, res) => {
    const todo = getTodoById(req.params.id)

    if (!todo) {
        return res.status(404).json({
            error: 'Not Found',
            message: `Todo with id "${req.params.id}" was not found`
        })
    }

    return res.status(200).json(todo)
})

router.put('/:id', (req, res) => {
    try {
        const updated = updateTodo(req.params.id, req.body)
        return res.status(200).json(updated)
    } catch (err) {
        return sendError(res, err)
    }
})

router.delete('/', (req, res) => {
    clearTodos()
    return res.status(204).send()
})

router.delete('/:id', (req, res) => {
    try {
        deleteTodo(req.params.id)
        return res.status(204).send()
    } catch (err) {
        return sendError(res, err)
    }
})

export default router
