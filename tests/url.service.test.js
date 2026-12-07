import {test , expect , jest , beforeEach } from "@jest/globals"


jest.unstable_mockModule("../src/models/url.model.js" , ()=>{

   return {
        default:{
        findOne: jest.fn(),
        create:jest.fn()
    }
   } 
})

jest.unstable_mockModule("nanoid" , ()=>{
    return {
        nanoid: jest.fn()
    }
})


const {default:Url} = await import("../src/models/url.model.js") // because it was default in that module 

const { createShortUrl } = await import("../src/services/url.service.js") // took directly from teh module as it was exported by name
//because static imports are done first so mock module not used , instead real module used hence use const {}  instead of import createShortUrl

const {nanoid} = await import("nanoid")



beforeEach(()=>{
    jest.clearAllMocks()
})



test("Creates a new short URL when the original URL doesn't exist." , async ()=>{

    const originalUrl = "https://www.youtube.com"
    const shortCode = "abc1234"
    const createdUrl = {originalUrl , shortCode, clicks:0}

    Url.findOne.mockResolvedValue(null)  // resolved value if asynchronous

    nanoid.mockReturnValue(shortCode) // return value if synchronous 

    Url.create.mockResolvedValue(createdUrl)

    const result = await createShortUrl(originalUrl)


    expect(result).toEqual({
        UrlObj:createdUrl,
        alreadyExisting:false
    })
})


test("Returns the existing short URL when the original URL already exists." , async ()=>{

    const originalUrl = "https://www.youtube.com"
    const shortCode = "abc1234"
    const UrlObj= {
        originalUrl,
        shortCode,
        clicks:100
    }
    Url.findOne.mockResolvedValue(UrlObj)
    const result = await createShortUrl(originalUrl)

    expect(result).toEqual({UrlObj , alreadyExisting:true})
    expect(nanoid).not.toHaveBeenCalled();
    expect(Url.create).not.toHaveBeenCalled();
})


test("Generates another shortcode when Nanoid produces an already-existing shortcode and Successfully creates the URL when a subsequent shortcode is unique." , async()=>{

    const originalUrl = "https://www.youtube.com"
    const shortCode1 = "abc1234"
    const shortCode2 = "def5678"

    const error = new Error("Duplicate key")
    error.code = 11000
    error.keyPattern = {shortCode:1}

    const newUrl = {
        originalUrl,
        shortCode:shortCode2,
        clicks:0
    }

    Url.findOne.mockResolvedValue(null)

    nanoid
        .mockReturnValueOnce(shortCode1)
        .mockReturnValueOnce(shortCode2)

    Url.create
            .mockRejectedValueOnce(error)
            .mockResolvedValueOnce(newUrl)
    
    const result = await createShortUrl(originalUrl)

    expect(result).toEqual({UrlObj:newUrl , alreadyExisting:false})

    expect(nanoid).toHaveBeenCalledTimes(2)
    expect(Url.create).toHaveBeenCalledTimes(2)

    expect(Url.create).toHaveBeenNthCalledWith(1 , {originalUrl , shortCode:shortCode1})
    expect(Url.create).toHaveBeenNthCalledWith(2 , {originalUrl , shortCode:shortCode2})
})



test("Throws an error if all 5 shortcode generation attempts fail." , async()=>{
    const originalUrl = "https://www.youtube.com"
    const shortCode = "abc1234"

    const error = new Error("Duplicate key")
    error.code = 11000
    error.keyPattern = {shortCode:1}

    const retries = 5

    Url.findOne.mockResolvedValue(null)
    nanoid.mockReturnValue(shortCode)
    Url.create.mockRejectedValue(error)

    await expect(createShortUrl(originalUrl)).rejects.toThrow("internal server error while creating shortCode limit reached , please try again")

    expect(nanoid).toHaveBeenCalledTimes(retries)
    expect(Url.findOne).toHaveBeenCalledTimes(1)
    expect(Url.create).toHaveBeenCalledTimes(retries)
})


