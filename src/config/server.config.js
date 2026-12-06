import "dotenv/config"

const port = process.env.PORT || 8000

const baseUrl = `http://localhost:${port}`

export {port,baseUrl }