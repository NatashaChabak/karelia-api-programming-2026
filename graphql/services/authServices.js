import jwt from 'jsonwebtoken'
import { getAuthUser } from '../databases/authdb.js'

export const login = async (username, password) => {
    const user = await getAuthUser(username)

    if (!user || user.password !== password) {
        throw new Error('Invalid credentials')
    }

    const token = jwt.sign(
        { username },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: '15m' }
    )

    return {
        username,
        access_token: token,
        token_type: 'Bearer',
        expires_in: '15m'
    }
}
