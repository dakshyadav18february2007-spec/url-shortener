import {useState} from 'react'
import './App.css'

function App(){
	const [url ,setUrl] = useState("");
	const [shortUrl , setShortUrl] = useState("https://www.youtube.com")	
	const [error , setError] = useState("")

	async function handleSubmit(event){
		event.preventDefault();
		setShortUrl("")
		setError("")
		try{
		const response = await fetch("http://localhost:3000/api/urls",{
										method:"POST",
										headers: { "Content-Type":"application/json"},
										body: JSON.stringify({originalUrl : url})
										}
					)
		if(!response.ok)
		{
			throw new Error(`ERROR : ${response.statusText}`)
		}
		
						
		const data = await response.json()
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
