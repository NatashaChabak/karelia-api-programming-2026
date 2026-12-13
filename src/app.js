import express from 'express'

import indexRouter from './routes/index.js'
import todosRouter from './routes/todos.js'

const app = express()

// support for json
app.use(express.json())

// define handlers for various routes
app.use('/', indexRouter)
app.use('/todos', todosRouter)

// malformed JSON body
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({
            error: 'Bad Request',
            message: 'Malformed JSON in request body'
        })
    }
    return next(err)
})

// export the app object to server.js where we referred to this
export default app
