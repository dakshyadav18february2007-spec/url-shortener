import "dotenv/config"

const port = process.env.PORT || 8000

const baseUrl = process.env.BACKEND_MODE === "prod" ? "https://url-shortener-lmao.vercel.app" : `http://localhost:${port}`


//"https://url-shortener-cn3c.onrender.com" : `http://localhost:${port}`
//https://url-shortener-lmao.vercel.app
export {port,baseUrl }
