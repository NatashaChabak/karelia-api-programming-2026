import 'dotenv/config'
import { readFileSync } from 'node:fs'
import express from 'express'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import swaggerUi from 'swagger-ui-express'
import YAML from 'yaml'

import indexRouter from './routes/index.js'
import todosRouter from './routes/todos.js'
import authRouter from './routes/auth.js'
import { verifyToken } from './middleware/verifytoken.js'

const app = express()
const openApiDocument = readFileSync(new URL('./openapi.yaml', import.meta.url), 'utf8')
const openApiSpec = YAML.parse(openApiDocument)

// support for json and cookies
app.use(express.json())
app.use(cookieParser())

// rate limiting (relaxed in tests)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: process.env.NODE_ENV === 'test' ? 10000 : 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        error: 'Too Many Requests',
        message: 'Too many requests, please try again later'
    }
})
app.use(limiter)

// OpenAPI / Swagger UI (public)
app.use('/doc', swaggerUi.serveFiles(openApiSpec), swaggerUi.setup(openApiSpec))

// public routes
app.use('/', indexRouter)
app.use('/auth', authRouter)

// protected routes
app.use('/todos', verifyToken, todosRouter)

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

export default app
