import jwt from 'jsonwebtoken'
import { getAuthUser } from '../databases/auth.js'

const ACCESS_TOKEN_EXPIRES = '15m'
const REFRESH_TOKEN_EXPIRES = '7d'
const ACCESS_EXPIRES_IN_SECONDS = 15 * 60

// Active refresh tokens (server-side invalidation on logout)
const activeRefreshTokens = new Set()

function accessSecret() {
    return process.env.JWT_ACCESS_SECRET || 'dev-access-secret'
}

function refreshSecret() {
    return process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret'
}

const generateAccessToken = (username) => {
    return jwt.sign(
        { sub: username, type: 'access' },
        accessSecret(),
        { expiresIn: ACCESS_TOKEN_EXPIRES }
    )
}

const generateRefreshToken = (username) => {
    return jwt.sign(
        { sub: username, type: 'refresh' },
        refreshSecret(),
        { expiresIn: REFRESH_TOKEN_EXPIRES }
    )
}

export function doLogin(username, password) {
    const user = getAuthUser(username)

    if (!user || user.password !== password) {
        return null
    }

    const accessToken = generateAccessToken(username)
    const refreshToken = generateRefreshToken(username)
    activeRefreshTokens.add(refreshToken)

    return {
        user: username,
        access_token: accessToken,
        refresh_token: refreshToken,
        token_type: 'Bearer',
        expires_in: ACCESS_EXPIRES_IN_SECONDS
    }
}

export const refreshAccessToken = (refreshToken) => {
    try {
        if (!activeRefreshTokens.has(refreshToken)) {
            return null
        }

        const payload = jwt.verify(refreshToken, refreshSecret())

        if (payload.type !== 'refresh') {
            return null
        }

        const user = getAuthUser(payload.sub)
        if (!user) {
            return null
        }

        const accessToken = generateAccessToken(payload.sub)
        return {
            access_token: accessToken,
            token_type: 'Bearer',
            expires_in: ACCESS_EXPIRES_IN_SECONDS
        }
    } catch (err) {
        return null
    }
}

export function invalidateRefreshToken(refreshToken) {
    if (refreshToken) {
        activeRefreshTokens.delete(refreshToken)
    }
}

export function resetAuthState() {
    activeRefreshTokens.clear()
}
