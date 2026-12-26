import {useState} from 'react'
import './App.css'

function App(){
	const [url ,setUrl] = useState("");
	const [shortUrl , setShortUrl] = useState("")	
	const [error , setError] = useState("")

	async function handleSubmit(event){
		event.preventDefault();
		setShortUrl("")
		setError("")
		const mode = "prod" // use prod for production and test for local
		const baseUrl = mode === "test" ? "http://localhost:3000" : "https://url-shortener-cn3c.onrender.com";
		try{
		const requestUrl = baseUrl + "/api/urls"
		const response = await fetch(requestUrl ,{
										method:"POST",
										headers: { "Content-Type":"application/json"},
										body: JSON.stringify({originalUrl : url})
										}
					)

		const data = await response.json()
		if(!response.ok)
		{
			const errorMessage = data.message
			console.log(data)
			throw new Error(`ERROR : ${errorMessage}`)
		}
		
						
		setShortUrl(data.shortUrl)
		}
		catch(err)
		{
			setError(err.message)
		}
	}





	return (
		<>
		<div className="container">
			<h1> Enter your long url here below </h1>
				
			<form onSubmit={handleSubmit}>
			<input type = "text"  
				placeholder = "https://www.example.com" 
				value = {url} 
				onChange={ (event) => setUrl(event.target.value) } /> 

			<button type="submit"> Shorten it </button>
			</form>	
			{
				(shortUrl !=="") && 
					(
						<div className="result">
						 
							<p> Shortened url </p>
							<a href = {shortUrl} target = "_blank"> {shortUrl} </a>
						</div> 
					)
			}

			{
				(error !=="") && (
						
						<div className="result">
						 
							<p> Error, please try again </p>
							<a target = "_blank"> {error} </a>
						</div> 
						)
			}
		</div>
		</>	
	)

	
}


export default App
