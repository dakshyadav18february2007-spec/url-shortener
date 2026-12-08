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


test("Handles a duplicate originalUrl error (MongoDB error code 11000)& Fetches and returns the existing URL document after encountering that duplicate" , async()=>{
    const shortCode = "abc1234"
    const error = new Error("Duplicate Key")
    error.code = 11000
    error.keyPattern = {originalUrl :1}

    const originalUrl = "https://www.youtube.com"
    const UrlObj = {originalUrl , shortCode , clicks:100}

    Url.create.mockRejectedValueOnce(error)


    nanoid.mockReturnValue(shortCode)
    Url.findOne.mockResolvedValueOnce(null)
                .mockResolvedValueOnce(UrlObj)

    const result = await createShortUrl(originalUrl)

    expect(result).toEqual({UrlObj , alreadyExisting:true})

})



test("Throws an error if the existing document cannot be found after the duplicate-key error." , async()=>{
    const originalUrl = "https://www.youtube.com"
    const shortCode = "abc1234"

    const error = new Error("Duplicate key")
    error.code = 11000
    error.keyPattern = {originalUrl:1}

    const retries = 5

    Url.findOne.mockResolvedValue(null)
    nanoid.mockReturnValue(shortCode)
    Url.create.mockRejectedValue(error)

    await expect(createShortUrl(originalUrl)).rejects.toThrow("internal server error while creating shortCode limit reached , please try again")

    expect(nanoid).toHaveBeenCalledTimes(retries)
    expect(Url.findOne).toHaveBeenCalledTimes(1+retries)
    expect(Url.create).toHaveBeenCalledTimes(retries)
})

test("Throws an error if findOne() fails." , async()=>{
    const error = new Error("findOne failed ")
    Url.findOne.mockRejectedValue(error)

    const originalUrl = "https://www.youtube.com"
    await expect(createShortUrl(originalUrl)).rejects.toThrow(error)
})

test("Throws an error if create() fails for a reason other than a duplicate-key collision", async()=>{
    const error = new Error("internal server error while creating shortCode")
    Url.findOne.mockResolvedValue(null)

    Url.create.mockRejectedValue(error)

    const originalUrl = "https://www.youtube.com"
    await expect(createShortUrl(originalUrl)).rejects.toThrow(error)
})

test("Two simultaneous requests for the same URL should not create duplicate documents", async () => {

    const originalUrl = "https://www.youtube.com";

    const urlDocument = {
        originalUrl,
        shortCode: "abc1234",
        clicks: 0
    };

    const duplicateError = new Error("Duplicate key");
    duplicateError.code = 11000;
    duplicateError.keyPattern = { originalUrl: 1 };

    // First two checks: URL does not exist
    // Third check: URL now exists
    Url.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(urlDocument);

    // Two requests generate different shortcodes
    nanoid
        .mockReturnValueOnce("abc1234")
        .mockReturnValueOnce("def5678");

    // First insertion succeeds, second encounters duplicate URL
    Url.create
        .mockResolvedValueOnce(urlDocument)
        .mockRejectedValueOnce(duplicateError);

    // Execute both requests concurrently
    const [result1, result2] = await Promise.all([
        createShortUrl(originalUrl),
        createShortUrl(originalUrl)
    ]);

    // Both requests should receive the same document
    expect(result1.UrlObj).toEqual(result2.UrlObj);
    //same document means shortcode is also same in both

    // Only one document should have been successfully created
    expect(Url.create).toHaveBeenCalledTimes(2);

    // Both requests initially check, and the failed request checks again
    expect(Url.findOne).toHaveBeenCalledTimes(3);
});
