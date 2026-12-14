import jwt from 'jsonwebtoken'
import { getAuthUser } from '../databases/auth.js'

export const verifyToken = (req, res, next) => {
    const authHeader = req.header('Authorization')

    if (!authHeader || !authHeader.toLowerCase().startsWith('bearer ')) {
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'Access token is missing or invalid'
        })
    }

    const token = authHeader.substring(7)

    try {
        const decodedToken = jwt.verify(
            token,
            process.env.JWT_ACCESS_SECRET || 'dev-access-secret'
        )

        if (decodedToken.type && decodedToken.type !== 'access') {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Access token is missing or invalid'
            })
        }

        if (!getAuthUser(decodedToken.sub)) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Access token is missing or invalid'
            })
        }

        req.user = decodedToken.sub
        next()
    } catch (err) {
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'Access token is missing or invalid'
        })
    }
}
