import express from "express";
import { createUrl} from "../controllers/url.controller.js";


const urlRouter = express.Router()

urlRouter.post("/" , createUrl)

export default urlRouter