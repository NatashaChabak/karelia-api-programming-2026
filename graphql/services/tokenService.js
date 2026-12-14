import jwt from 'jsonwebtoken'
import { getAuthUser } from '../databases/authdb.js'

export const verifyToken = async (authHeader) => {
    if (!authHeader || !authHeader.toLowerCase().startsWith('bearer ')) {
        return null
    }

    const token = authHeader.substring(7)

    try {
        const decodedToken = jwt.verify(token, process.env.JWT_ACCESS_SECRET)

        const user = await getAuthUser(decodedToken.username)
        if (!user) {
            return null
        }

        return user.username
    } catch (err) {
        return null
    }
}
