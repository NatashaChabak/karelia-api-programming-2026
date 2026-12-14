import { v4 as uuidv4 } from 'uuid'
import { pool } from './mariadb.js'

const ALLOWED_STATES = ['todo', 'doing', 'done']

function formatDate(value) {
    if (value === null || value === undefined) {
        return null
    }
    if (value instanceof Date) {
        return value.toISOString()
    }
    return String(value)
}

function mapTodoRow(row) {
    if (!row) {
        return null
    }
    return {
        id: row.id,
        title: row.title,
        description: row.description ?? '',
        state: row.state,
        dueDate: formatDate(row.dueDate),
        createdAt: formatDate(row.createdAt),
        updatedAt: formatDate(row.updatedAt)
    }
}

export const getAllTodos = async (state) => {
    let conn

    try {
        conn = await pool.getConnection()

        let rows
        if (state !== undefined && state !== null && state !== '') {
            if (!ALLOWED_STATES.includes(state)) {
                throw new Error(`state must be one of: ${ALLOWED_STATES.join(', ')}`)
            }
            rows = await conn.query(
                'SELECT id, title, description, state, dueDate, createdAt, updatedAt FROM todoitems WHERE state = ?',
                [state]
            )
        } else {
            rows = await conn.query(
                'SELECT id, title, description, state, dueDate, createdAt, updatedAt FROM todoitems'
            )
        }

        return rows.map(mapTodoRow)
    } catch (error) {
        console.error('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release()
    }
}

export const getTodoById = async (id) => {
    let conn

    try {
        conn = await pool.getConnection()

        const rows = await conn.query(
            'SELECT id, title, description, state, dueDate, createdAt, updatedAt FROM todoitems WHERE id = ?',
            [id]
        )

        return rows.length > 0 ? mapTodoRow(rows[0]) : null
    } catch (error) {
        console.error('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release()
    }
}

export const addTodo = async ({ title, description, state, dueDate }) => {
    let conn

    if (!title || String(title).trim() === '') {
        throw new Error('title is required')
    }

    const resolvedState = state === undefined || state === null || state === ''
        ? 'todo'
        : state

    if (!ALLOWED_STATES.includes(resolvedState)) {
        throw new Error(`state must be one of: ${ALLOWED_STATES.join(', ')}`)
    }

    try {
        conn = await pool.getConnection()
        const newId = uuidv4()
        const now = new Date()

        const result = await conn.query(
            `INSERT INTO todoitems
                (id, title, description, state, dueDate, createdAt, updatedAt)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                newId,
                String(title).trim(),
                description ?? null,
                resolvedState,
                dueDate ? new Date(dueDate) : null,
                now,
                now
            ]
        )

        if (Number(result.affectedRows) !== 1) {
            throw new Error('Todo insertion failed')
        }

        await conn.commit()
        conn.release()
        conn = null

        return getTodoById(newId)
    } catch (error) {
        console.error('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release()
    }
}

export const updateTodo = async (id, updates) => {
    let conn

    try {
        const existing = await getTodoById(id)
        if (!existing) {
            return null
        }

        const title = updates.title !== undefined ? String(updates.title).trim() : existing.title
        if (!title) {
            throw new Error('title must be a non-empty string')
        }

        const description = updates.description !== undefined
            ? updates.description
            : existing.description

        const state = updates.state !== undefined ? updates.state : existing.state
        if (!ALLOWED_STATES.includes(state)) {
            throw new Error(`state must be one of: ${ALLOWED_STATES.join(', ')}`)
        }

        let dueDate = existing.dueDate
        if (updates.dueDate !== undefined) {
            dueDate = updates.dueDate ? new Date(updates.dueDate) : null
        } else if (existing.dueDate) {
            dueDate = new Date(existing.dueDate)
        } else {
            dueDate = null
        }

        const now = new Date()
        conn = await pool.getConnection()

        const result = await conn.query(
            `UPDATE todoitems
             SET title = ?, description = ?, state = ?, dueDate = ?, updatedAt = ?
             WHERE id = ?`,
            [title, description ?? null, state, dueDate, now, id]
        )

        if (Number(result.affectedRows) !== 1) {
            throw new Error('Todo update failed')
        }

        await conn.commit()
        conn.release()
        conn = null

        return getTodoById(id)
    } catch (error) {
        console.error('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release()
    }
}

export const deleteTodo = async (id) => {
    let conn

    try {
        conn = await pool.getConnection()

        const result = await conn.query(
            'DELETE FROM todoitems WHERE id = ?',
            [id]
        )

        await conn.commit()
        return Number(result.affectedRows) === 1
    } catch (error) {
        console.error('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release()
    }
}
