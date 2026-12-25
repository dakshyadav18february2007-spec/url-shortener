import { nanoid } from "nanoid";
import Url from "../models/url.model.js";

export const createShortUrl = async (originalUrl)=>{

    let UrlObj = await Url.findOne({originalUrl})
        if(UrlObj)
        {
            return {UrlObj , alreadyExisting:true}
        }


    
        //handling collision in nanoid
    let retryLimit = 5;
    while(!UrlObj && retryLimit >0)
    {
        retryLimit -=1
        const shortCode = nanoid(7)
        try {
            UrlObj = await Url.create({originalUrl , shortCode})
        }catch(error)
        {
            if (error.code == 11000 && error.keyPattern?.shortCode == 1) // uniqueness of shortcode violated
            {
                continue
            }

            else if (error.code == 11000 && error.keyPattern?.originalUrl ==1)//race condition with originalUrl
            {
                UrlObj = await Url.findOne({originalUrl})
                if (UrlObj)
                {
                    return {UrlObj, alreadyExisting:true}
                }
                
            }
            else 
                throw new Error("internal server error while creating shortCode")
        }
    }
    
    if (UrlObj)
    return {UrlObj, alreadyExisting:false}
    else
        throw new Error ("internal server error while creating shortCode limit reached , please try again")
}

export const getUrlAndTraceClick = async(shortCode)=>{
    const originalUrl = await Url.findOneAndUpdate(
                                                    {shortCode} , 
                                                    {$inc:{clicks:1}},
                                                    {returnDocument:"after"}
    )
    return originalUrl
}