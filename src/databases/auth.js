const authUsers = [
    { username: 'jk', password: 'sala' },
    { username: 'student', password: 'pass' },
    { username: 'natalia', password: 'secret123' }
]

export const getAuthUser = (username) => {
    return authUsers.find(u => u.username === username)
}
