// Mini API Dashboard

// > Selecting the output divs for later use.
const dogOutput = document.getElementById("dog-output");
const catOutput = document.getElementById("cat-output");
const weatherOutput = document.getElementById("weather-output");
const currencyOutput = document.getElementById("currency-output");
const movieOutput = document.getElementById("movies-output");
const githubOutput = document.getElementById("github-output");
const jokeOutput = document.getElementById("joke-output");
const triviaOutput = document.getElementById("trivia-output");

function expandCard(cardId) {
	const card = document.getElementById(cardId);
	if (!card) return;
	card.classList.add("expanded");
	setTimeout(() => card.classList.remove("expanded"), 1400);
}

// [1. DOG API]
async function getDogImage() {
	expandCard("dog-api");
	dogOutput.innerHTML = `<p>Fetching a random dog image... 🐶</p>`; // Set a loading message in the output div while fetching the dog image.

	const response = await fetch("https://dog.ceo/api/breeds/image/random"); // fetches a random dog image from the Dog API.

	const data = await response.json(); // converts the response to JSON format and saves it in a variable.

	console.log("data", data); // << logs the data to the console for debugging purposes.

	dogOutput.innerHTML = `<img src="${data.message}" alt="Random Dog Image" />`; // displays the dog image in the output div.

	// ! Note: The API returns the image URL in the "message" property of the response data.
}

// [2. CAT API]
async function getCatImage() {
	expandCard("cat-api");
	const response = await fetch("https://api.thecatapi.com/v1/images/search"); // fetches a random cat image from the Cat API.

	const data = await response.json(); // converts the response to JSON format and saves it in a variable.

	console.log("data", data); // << logs the data to the console for debugging purposes.

	catOutput.innerHTML = `<img src="${data[0].url}" alt="Random Cat Image" />`; // displays the cat image in the output div.

	// ! Note: The API returns an array of image objects, so we access the first element (data[0]) to get the image URL.
}

// [3.WEATHER API]
async function getWeather() {
	expandCard("weather-api");
	const input = document.getElementById("city-input");
	const cityNameInput = input?.value.trim();

	if (!cityNameInput) {
		weatherOutput.innerHTML = `<p style="color: #d00000; font-size: 0.9rem;"><em>Please enter a city name.</em></p>`;
		return;
	}

	weatherOutput.innerHTML = `<p>Looking up ${cityNameInput}... ⏳</p>`;

	try {
		// Step 1: Convert city to coordinates (latitude/longitude)
		const geoResponse = await fetch(
			`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
				cityNameInput,
			)}&count=1`,
		);

		const geoData = await geoResponse.json();

		console.log("geoData", geoData); // << logs the geocoding data to the console for debugging purposes.

		if (!geoData.results || geoData.results.length === 0) {
			weatherOutput.innerHTML = `<p>City not found. Please try again with a valid city name.</p>`;
			return;
		}

		const city = geoData.results[0];
		const {
			latitude,
			longitude,
			name: resolvedCityName,
			country,
			admin1,
		} = city;
		const locationName = admin1 || country || "Your location";

		// Step 2: Get current weather for coordinates including humidity, temperature, and wind speed.
		const weatherResponse = await fetch(
			`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=fahrenheit&windspeed_unit=mph&hourly=relativehumidity_2m&timezone=auto`,
		);
		const weatherData = await weatherResponse.json();

		if (!weatherData.current_weather) {
			weatherOutput.innerHTML = `<p>Could not load weather for ${resolvedCityName}. Try again.</p>`;
			return;
		}

		const current = weatherData.current_weather;
		const humidity = weatherData.hourly?.relativehumidity_2m?.[0] ?? "N/A";

		const currentTime = new Date().toLocaleString("en-US", {
			timeZone:
				weatherData.timezone ||
				Intl.DateTimeFormat().resolvedOptions().timeZone,
			hour: "numeric",
			minute: "2-digit",
		});

		weatherOutput.innerHTML = `			
			<p><strong>${resolvedCityName}, ${locationName}</strong></p>
			</br>
			<p>Local Time: <strong>${currentTime}</strong></p>
			</br>
			<p>🌡️ Temperature: ${current.temperature}°F</p>
			<p>💧 Humidity: ${humidity}%</p>
			<p>💨 Wind Speed: ${current.windspeed} mph</p>



		`;
	} catch (error) {
		console.error(error);
		weatherOutput.innerHTML = `<p>Oops! Something went wrong. Check your internet and try again.</p>`;
	}
}

// [4. CURRENCY API]
const exchangeApiKey = "0a7799a3c1e21114954f5af7"; // API key for the ExchangeRate API, which is required to authenticate requests to the API and access currency exchange rate data.

// Selecting the base and target currency select elements, as well as the amount input element, from the HTML. These elements will be used to allow the user to select the currencies they want to convert between and enter the amount they want to convert. The selected values from these elements will be used in the currency conversion calculation when fetching exchange rates from the API.
const baseCurrencySelect = document.getElementById("base-currency-select"); // Selects the base currency select element from the HTML, which will be populated with currency options fetched from the ExchangeRate API.

const targetCurrencySelect = document.getElementById("target-currency-select"); // Selects the target currency select element from the HTML, which will also be populated with currency options fetched from the ExchangeRate API.

const amountInput = document.getElementById("amount-input"); // Selects the amount input element from the HTML, which allows the user to enter the amount of currency they want to convert. This value will be used in the currency conversion calculation when fetching exchange rates from the API.

// The populateCurrencySelector function - responsible for fetching the list of supported currency codes from the ExchangeRate API and populating the base and target currency select elements in the HTML. It also sets default values for both selects (USD for base and EUR for target) after successfully loading the options.
async function populateCurrencySelector() {
	if (!baseCurrencySelect || !targetCurrencySelect) return;
	// Set initial loading state for the select elements.
	baseCurrencySelect.innerHTML = `<option value="">Loading currencies...</option>`;
	targetCurrencySelect.innerHTML = `<option value="">Loading currencies...</option>`;

	if (
		localStorage.getItem("currencyCodes") &&
		localStorage.getItem("currencyCodesTimestamp") &&
		Date.now() - parseInt(localStorage.getItem("currencyCodesTimestamp")) <
			60 * 1000 // Cache for about 1 minute (60,000 ms)
	) {
		const cachedCodes = JSON.parse(localStorage.getItem("currencyCodes"));
		sortCurrencyCodes(cachedCodes);
	} else {
		const response = await fetch(
			`https://v6.exchangerate-api.com/v6/${exchangeApiKey}/codes`,
		);

		const data = await response.json();

		if (data.result === "success" && Array.isArray(data.supported_codes)) {
			saveCodeToStorage(data.supported_codes);
			sortCurrencyCodes(data.supported_codes);
		} else {
			throw new Error("Could not get supported codes from API");
		}
	}
}

function saveCodeToStorage(codes) {
	localStorage.setItem("currencyCodes", JSON.stringify(codes));
	localStorage.setItem("currencyCodesTimestamp", Date.now().toString());
}

function sortCurrencyCodes(codes) {
	const sortedCodes = codes.sort((a, b) => a[0].localeCompare(b[0])); // Sort the currency codes alphabetically by their code (the first element of each pair).

	const options = sortedCodes
		.map(
			(currency) =>
				`<option value="${currency[0]}">${currency[0]} - ${currency[1]}</option>`,
		) // Map each currency code pair to an HTML option element, using the code as the value and displaying both the code and the currency name.

		.join(""); // join them into a single string.

	// Set the innerHTML of both the base and target currency select elements to the generated options, and set default values for both selects.
	baseCurrencySelect.innerHTML = options;
	targetCurrencySelect.innerHTML = options;
	baseCurrencySelect.value = "USD";
	targetCurrencySelect.value = "EUR";
}

window.addEventListener("DOMContentLoaded", populateCurrencySelector); // When the DOM content is fully loaded, the populateCurrencySelector function is called to load the currency options into the select elements.

async function getExchangeRates() {
	expandCard("currency-api");
	const amount = amountInput?.value ? Number(amountInput.value) : null; // Get the amount to convert from the input field, defaulting to 1 if the input is empty or invalid. (Alternative approach using optional chaining and nullish coalescing operator)

	if (!amount) {
		currencyOutput.innerHTML = `<p>Please enter a valid amount.</p>`;
		currencyOutput.style.color = "red";
		return;
	}

	const baseCurrency = baseCurrencySelect?.value || "USD"; //	 Get the selected base currency from the select element, defaulting to "USD" if not available.
	const targetCurrency = targetCurrencySelect?.value || "EUR"; //	Get the selected target currency from the select element, defaulting to "EUR" if not available.

	currencyOutput.innerHTML = `<p>Loading rates for ${amount} ${baseCurrency} → ${targetCurrency} ...</p>`; // Set a loading message in the output div while fetching the exchange rates.
	currencyOutput.style.color = "black";

	// Fetch the latest exchange rates for the selected base currency from the ExchangeRate API. The API key is included in the URL, and the base currency is specified as a path parameter. The response is expected to include a "conversion_rates" object that contains the exchange rates for various target currencies relative to the base currency.
	try {
		const response = await fetch(
			`https://v6.exchangerate-api.com/v6/${exchangeApiKey}/latest/${baseCurrency}`,
		);
		const data = await response.json();

		console.log("DATA: ", data);

		if (data.result !== "success") {
			throw new Error(data.error_type || "Failed to fetch rates"); // If the API response does not indicate success, an error is thrown with a message from the API or a default message indicating that fetching the rates failed.
		}

		const rates = data.conversion_rates; // The exchange rates are extracted from the API response and stored in the "rates" variable for further processing.
		const baseToTarget = rates[targetCurrency]; // The specific exchange rate for converting from the base currency to the target currency is retrieved from the "rates" object using the target currency code as the key. If the target currency code is not found in the rates, baseToTarget will be undefined.

		// If the exchange rate for the target currency is not found (i.e., baseToTarget is undefined), a message is displayed in the output div indicating that no conversion rate was found for the selected target currency, and the function returns early to prevent further processing.
		if (baseToTarget === undefined) {
			currencyOutput.innerHTML = `<p>No conversion rate found for ${targetCurrency}.</p>`;
			return;
		}

		// If the exchange rate is successfully retrieved, the converted amount is calculated by multiplying the input amount by the exchange rate (baseToTarget). The result is rounded to 2 decimal places using the toFixed(2) method for better readability. Finally, the conversion result is displayed in the output div, showing the original amount and currency, as well as the converted amount and target currency in a formatted message.
		const convertedAmount = (amount * baseToTarget).toFixed(2);
		currencyOutput.innerHTML = `<p><strong>${amount} ${baseCurrency} = ${convertedAmount} ${targetCurrency}</strong></p>`;
		currencyOutput.style.color = "green";
	} catch (error) {
		console.error(error);
		currencyOutput.innerHTML = `<p>Sorry, couldn't fetch exchange rates right now. Try again.</p>`; // If any error occurs during the fetch operation or processing of the exchange rates, the error is logged to the console for debugging purposes, and a user-friendly error message is displayed in the output div indicating that the exchange rates could not be fetched at the moment.
	}
}

// [5. MOVIE API]

const movieApiKey = "2b5d6863b05ea5696771c5ac7b7d4464"; // API key for the Movie Database API, which is required to authenticate requests to the API and access movie data.

async function getMovies() {
	expandCard("movies-api");
	const response = await fetch(
		`https://api.themoviedb.org/3/movie/popular?api_key=${movieApiKey}&language=en-US&page=1`,
	); // Fetches a list of popular movies from the Movie Database API using the provided API key. The request includes query parameters to specify the language and page number for pagination.

	const data = await response.json();

	console.log("data", data); // << logs the data to the console for debugging purposes.

	if (data.results && data.results.length > 0) {
		const moviesList = data.results
			.slice(0, 5) // Take the top 5 movies from the results.
			.map(
				(movie) =>
					`<li><strong>${movie.title}</strong> (Rating: <span style="letter-spacing: 0.5px;">${movie.vote_average.toFixed(1)})</span></li>`,
			) // Map each movie to an HTML list item that displays the movie title and its average rating.
			.join(""); // Join the list items into a single string.

		movieOutput.innerHTML = `<ol>${moviesList}</ol>`; // Display the list of popular movies in the output div as an unordered list.
	} else {
		movieOutput.innerHTML = `<p>No popular movies found at the moment. Try again later.</p>`; // If no movies are found in the API response, a message is displayed in the output div indicating that no popular movies are available at the moment.
	}
}

// [6. GITHUB API]
async function getGitHubUser() {
	expandCard("github-api");
	const username = document.getElementById("github-username"); // gets the username from the input field in HTML.

	if (!username || !username.value.trim()) {
		githubOutput.innerHTML = `<p style="color: #d00000; font-size: 0.9rem;"><em>Please enter a GitHub username.</em></p>`;
		return;
	}

	githubOutput.innerHTML = `<p>Looking up ${username.value}... ⏳</p>`;

	const response = await fetch(
		`https://api.github.com/users/${username.value}`,
	); // fetches the GitHub user information based on the username.

	const data = await response.json();

	console.log("data", data); // << logs the data to the console for debugging purposes.

	if (data.message === "Not Found") {
		githubOutput.innerHTML = `<p style="color: #d00000; font-size: 0.9rem;"><em>User not found. Please check the username and try again.</em></p>`;
		return;
	}

	// get user's login, public repos, followers,  and avatar URL from the API response and display them in the output div.
	githubOutput.innerHTML = `
		<p><strong>${data.login}</strong></p>
		
		</br>
		<p>Public Repos: ${data.public_repos}</p>
		<p>Followers: ${data.followers}</p>
		<img src="${data.avatar_url}" alt="${data.login}'s avatar" style="max-width: 100px; border-radius: 50%;" />
		</br>
		<p><a href="${data.html_url}" target="_blank"><em>View profile on GitHub<em></a></p>
	`;
}

// [7. JOKE API]
async function getJoke() {
	expandCard("joke-api");
	const response = await fetch("https://v2.jokeapi.dev/joke/Any");
	const data = await response.json();
	console.log("data", data); // << logs the data to the console for debugging purposes.

	if (data.type === "single") {
		jokeOutput.innerHTML = `<p>${data.joke}</p>`;
	} else if (data.type === "twopart") {
		jokeOutput.innerHTML = `
			<p style="line-height: 1.5;">${data.setup}</p>
			</br>
			<p><em>${data.delivery}</em></p>
		`;
	} else {
		jokeOutput.innerHTML = `<p style="color: #d00000; font-size: 0.9rem;"><em>Sorry, couldn't fetch a joke at the moment. Try again later.</em></p>`;
	}
}

// [8. TRIVIA API]
const triviaCategorySelect = document.getElementById("trivia-category-select");

const difficultyLevelSelect = document.getElementById("difficulty-level");
let difficultyLevel = difficultyLevelSelect.value; // Initialize the difficulty level variable with the default value from the select element.

difficultyLevelSelect.addEventListener("change", (e) => {
	difficultyLevel = e.target.value; // Update the difficulty level variable whenever the user changes the selection in the difficulty level select element.
});

async function populateTriviaSelector() {
	if (!triviaCategorySelect) return; // Check if the trivia category select element exists before proceeding. If it doesn't exist, the function returns early to prevent errors when trying to manipulate the DOM element.

	const response = await fetch("https://opentdb.com/api_category.php");
	const data = await response.json();
	console.log("data", data); // << logs the data to the console for debugging purposes.

	const sortedCategories = data.trivia_categories.sort((a, b) =>
		a.name.localeCompare(b.name),
	); // Get the trivia categories from the API response and sort them alphabetically.

	const options = `
		<option value="" disabled selected>Select a category</option>
		${sortedCategories
			.map(
				(category) =>
					`<option value="${category.id}">${category.name}</option>`,
			)
			.join("")}
	`;

	triviaCategorySelect.innerHTML = options;
}

window.addEventListener("DOMContentLoaded", populateTriviaSelector); // When the DOM content is fully loaded, the populateTriviaSelector function is called to load the trivia categories into the select element.

let triviaCooldown = false;

async function getTrivia() {
	if (triviaCooldown) return;
	triviaCooldown = true;

	setTimeout(() => {
		triviaCooldown = false;
	}, 2000); // 2 second cooldown

	expandCard("trivia-api");
	const categoryId = triviaCategorySelect.value; // Get the selected category ID from the trivia category select element.
	if (!categoryId) {
		triviaOutput.innerHTML = `<p style="color: #d00000; font-size: 0.9rem;"><em>Please select a trivia category first.</em></p>`;
		return;
	}

	try {
		const response = await fetch(
			`https://opentdb.com/api.php?amount=1&category=${categoryId}&difficulty=${difficultyLevel}&type=multiple`,
		);

		if (!response.ok) {
			if (response.status === 429) {
				triviaOutput.innerHTML = `<p style="color: #d00000; font-size: 0.9rem;"><em>Too many requests! Please wait a few seconds and try again.</em></p>`;
				return;
			}
			throw new Error("Network response was not ok");
		} // display message if too many requests were made.

		const data = await response.json();
		console.log("data", data); // << logs the data to the console for debugging purposes.

		// Check if we acutally got a question.
		if (!data.results || data.results.length === 0) {
			triviaOutput.innerHTML = `<p style="color: #d00000; font-size: 0.9rem;"><em>No trivia questions available at this time. Please try again.</em></p>`;
			return; // exit early, no auto-refresh.
		}

		const questionData = data.results[0];
		const Answers = [
			...data.results[0].incorrect_answers,
			data.results[0].correct_answer,
		].sort(() => Math.random() - 0.5); // Combine the correct answer with the incorrect answers into a single array and shuffle it randomly to display the answers in a random order.

		triviaOutput.innerHTML = `
		<p style="line-height: 1.3;"><strong>${data.results[0].question}</strong></p>
		</br>
		${Answers.map((answer) => `<button class="trivia-answer">${answer}</button>`).join("")}
		<div id="trivia-feedback" class="trivia-feedback" aria-live="polite"></div>
	`;

		// Add click event listeners to all answer buttons to check if the selected answer is correct and provide feedback to the user.
		const answerButtons = triviaOutput.querySelectorAll(".trivia-answer");
		const feedback = triviaOutput.querySelector("#trivia-feedback");

		answerButtons.forEach((button) => {
			button.addEventListener("click", () => {
				answerButtons.forEach((b) =>
					b.classList.remove("correct", "incorrect"),
				);
				feedback.classList.remove("correct", "incorrect");

				if (button.textContent === questionData.correct_answer) {
					button.classList.add("correct");
					feedback.textContent = "Correct! 🎉";
					feedback.classList.add("correct");
				} else {
					button.classList.add("incorrect");
					feedback.innerHTML = `Incorrect ❌
				</br> <em><span style="color: #1c7831; font-weight: 400;">(correct answer: <span style="font-weight: 600;">${data.results[0].correct_answer})</span></span></em>`;
					feedback.classList.add("incorrect");
				}
			});
		});
	} catch (error) {
		console.error(error);
		triviaOutput.innerHTML = `<p style="color: #d00000; font-size: 0.9rem;"><em> Could not fetch trivia question. Please try again.</em></p>`;
	} // do NOT auto-refresh if fetch fails.
}
