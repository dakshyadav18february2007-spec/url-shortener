import { nanoid } from "nanoid";
import Url from "../models/url.model.js";

export const createShortUrl = async (originalUrl)=>{

    const UrlObj = await Url.findOne({originalUrl})
        if(UrlObj)
        {
            return {UrlObj , alreadyExisting:true}
        }


    const shortCode = nanoid(7)
    UrlObj = await Url.create({originalUrl , shortCode})
    return {UrlObj, alreadyExisting:false}
}

export const getUrlAndTraceClick = async(shortCode)=>{
    const originalUrl = await Url.findOneAndUpdate(
                                                    {shortCode} , 
                                                    {$inc:{clicks:1}},
                                                    {new:true}
    )
    return originalUrl
}