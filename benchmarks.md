
#
### API endpoints

1) /SHORTURL  -> redirects to the original url

    example /fV1n-gj -> youtube.com

2) /api/urls  -> make a new shorturl  
    send the originalUrl via req.body
#
### Benchmarking
1) to /shortUrl

    autocannon -c 20 -d 60 -p 1 https://url-shortener-cn3c.onrender.com/fV1n-gj         

2) to /api/urls

    autocannon -c 20 -d 60 -p 1 \
    -m POST 
    -H "Content-Type: application/json" 
    -I 
    -b '{"originalUrl":"https://example.com/[<id>]"}' 
    https://url-shortener-cn3c.onrender.com/api/urls
#