import { type } from "node:os";
import { createShortUrl , getUrlAndTraceClick } from "../services/url.service.js";
import { baseUrl } from "../config/server.config.js";

export const createUrl = async(req,res)=>{
    try {
        const {originalUrl } = req.body

        if (!originalUrl || typeof originalUrl !=="string")
        {
            return res.status(400).json({message:"invalid url"})
        }


        let parsedUrl ;
        try {
            parsedUrl = new URL(originalUrl)
        }catch{
            return res.status(400).json({message:"invalid url format"})
        }

        if (!["http:","https:"].includes(parsedUrl.protocol)){
            return res.status(400).json({message:" only http or https allowed"})
        }

        
        let newUrl  = await createShortUrl(originalUrl)
        const message = newUrl.alreadyExisting? "already existing url" : "created successfully"

        newUrl = newUrl.UrlObj
        return res.status(200).json(
            {
               message,
                originalUrl : newUrl.originalUrl,
                shortCode : newUrl.shortCode,
                shortUrl: `${baseUrl}/${newUrl.shortCode}`
            }
        )
    }
    catch(error){
        console.error(error)
        return res.status(500).json({message:"internal server error in creating the url , please try again"})
    }
}

export const redirectUrl = async(req,res)=>{
    try{
        const {shortCode} = req.params
        const url = await getUrlAndTraceClick(shortCode)
        
        if(!url){
            return res.status(400).json({message:"url not found"})
        }

        return res.redirect(302,url.originalUrl)
    }
    catch(error){
        console.error(error)
        return res.status(500).json({message:"error in redirecting url"})
    }
}