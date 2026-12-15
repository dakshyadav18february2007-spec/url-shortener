import { rateLimit } from "express-rate-limit"

const limiter = rateLimit({
    windowMs:10*60*1000,
    limit:50,
    message:"Request Limit Reached ,  please try again later",
    statusCode:429,
    standardHeaders:true
})


const redirectLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many redirect requests. Please try again later."
    }
});

export  {limiter , redirectLimiter}