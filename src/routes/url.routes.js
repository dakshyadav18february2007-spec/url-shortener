import express from "express";
import { createUrl} from "../controllers/url.controller.js";
import {limiter} from "../middlewares/middleware.exports.js"

const urlRouter = express.Router()

urlRouter.post("/" , limiter ,createUrl)

export default urlRouter