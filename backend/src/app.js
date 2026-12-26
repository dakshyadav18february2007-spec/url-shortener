import express from "express"
import cors from "cors"
import urlRouter from "./routes/url.routes.js"
import { redirectUrl } from "./controllers/url.controller.js"
import { redirectLimiter } from "./middlewares/rateLimiter.middleware.js"
const app = express()
app.use(cors({
	origin:["http://localhost:5173" , "https://url-shortener-lmao.vercel.app"]
}))
app.set("trust proxy",1)
app.use(express.json())
app.get("/" , (req,res)=>{
    return res.status(200).json({message:"ready n running"})
})

app.use("/api/urls" , urlRouter)

app.get("/:shortCode" ,redirectLimiter , redirectUrl )

export default app
