import { readFileSync } from 'node:fs'
import express from 'express'
import swaggerUi from 'swagger-ui-express'
import YAML from 'yaml'

import indexRouter from './routes/index.js'
import todosRouter from './routes/todos.js'

const app = express()
const openApiDocument = readFileSync(new URL('./openapi.yaml', import.meta.url), 'utf8')
const openApiSpec = YAML.parse(openApiDocument)

// support for json
app.use(express.json())

// OpenAPI / Swagger UI
app.use('/doc', swaggerUi.serve, swaggerUi.setup(openApiSpec))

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
