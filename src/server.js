import {port} from "./config/server.config.js"
import app from "./app.js"
import connectDB from "./config/db.js"

const startServer = async ()=>{
    const result = await connectDB()

    app.listen(port, 
        ()=>{console.log(`server ready on port ${port}`)}
            )
}

startServer()