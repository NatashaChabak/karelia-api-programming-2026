import {
    getAllTodos,
    getTodoById,
    addTodo,
    updateTodo,
    deleteTodo
} from './databases/todoitemsdb.js'
import { login } from './services/authServices.js'

export const resolvers = {
    Query: {
        getAllTodos: (parent, args, context) => {
            if (!context.user) {
                throw new Error('Not authenticated')
            }
            return getAllTodos(args.state)
        },
        getTodoById: (parent, args, context) => {
            if (!context.user) {
                throw new Error('Not authenticated')
            }
            return getTodoById(args.id)
        }
    },
    Mutation: {
        login: (_, { username, password }) => login(username, password),
        addTodo: (_, args, context) => {
            if (!context.user) {
                throw new Error('Not authenticated')
            }
            return addTodo(args)
        },
        updateTodo: async (_, args, context) => {
            if (!context.user) {
                throw new Error('Not authenticated')
            }
            const { id, ...updates } = args
            const updated = await updateTodo(id, updates)
            if (!updated) {
                throw new Error('Todo not found')
            }
            return updated
        },
        deleteTodo: async (_, args, context) => {
            if (!context.user) {
                throw new Error('Not authenticated')
            }
            return deleteTodo(args.id)
        }
    }
}
