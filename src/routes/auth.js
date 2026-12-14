import express from 'express'
import {
    doLogin,
    refreshAccessToken,
    invalidateRefreshToken
} from '../services/auth.js'

const router = express.Router()

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/auth'
}

router.post('/', (req, res) => {
    const { username, password } = req.body

    if (!username || !password) {
        return res.status(400).json({
            error: 'Bad Request',
            message: 'Username and password are required'
        })
    }

    const result = doLogin(username, password)

    if (!result) {
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'Invalid credentials'
        })
    }

    const { refresh_token, ...response } = result

    return res
        .cookie('refresh_token', refresh_token, cookieOptions)
        .status(200)
        .json(response)
})

router.post('/refresh', (req, res) => {
    const refreshToken = req.cookies?.refresh_token

    if (!refreshToken) {
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'Refresh token is missing'
        })
    }

    const result = refreshAccessToken(refreshToken)

    if (!result) {
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'Invalid or expired refresh token'
        })
    }

    return res.status(200).json(result)
})

router.post('/logout', (req, res) => {
    const refreshToken = req.cookies?.refresh_token
    invalidateRefreshToken(refreshToken)
    res.clearCookie('refresh_token', cookieOptions)
    return res.status(200).json({
        message: 'Logged out successfully'
    })
})

export default router
