# js-api-dashboard_magali

# 🌐 JavaScript API Dashboard

A mini interactive dashboard built with HTML, CSS, and JavaScript that fetches data from multiple public APIs to display dynamic content like dog and cat images, weather info, currency exchange rates, trending movies, GitHub user profiles, jokes, and trivia questions.

This project demonstrates API integration, DOM manipulation, and responsive design.

## Author

**Magali Bogarin**  
GitHub: https://github.com/mbogarin

## 📑 Table of Contents

- [Project Description](#project-description)
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Screenshots](#screenshots)
- [Roadmap](#roadmap)
- [Collaborators](#collaborators)
- [Technologies](#technologies)
- [Project Structure](#project-structure)
- [Notes](#notes)

## Project Description

This dashboard allows users to:

- Fetch random dog and cat images.
- Get current weather information for any city.
- Convert currencies with live exchange rates.
- View top trending movies.
- Look up GitHub user info.
- Get a random joke.
- Play trivia questions with selectable categories and difficulty.

The layout is responsive and interactive, with expanding cards and real-time feedback for trivia.

## Features

- Dog & Cat Image APIs: Fetch random dog and cat images.
- Weather API: Search for weather information by city, including temperature, humidity, and wind speed.
- Currency Exchange API: Convert between currencies using live exchange rates.
- Trending Movies API: Show top 5 trending movies with ratings.
- GitHub API: Look up GitHub user info, including profile image, public repos, and followers.
- Joke API: Fetch random jokes (single and two-part).
- Trivia API: Select category and difficulty, answer trivia questions with instant feedback.
- Responsive Grid Layout: Works well on desktop and mobile devices.
- Interactive UI: Expanding cards and live feedback for trivia questions.

## Installation

Before running this project, make sure you have:

- Instructions

1. Clone this repository

    ```
    bash
    git clone https://github.com/mbogarin/js-api-dashboard_magali.git

    ```

2. Navigate into the project folder

    ```
    bash
    cd js-api-dashboard_magali

    ```

3. Open `index.html` in your browser

No build tools required. Just a modern browser with internet access to fetch API data.

## Usage

- Click “Get Dog” or “Get Cat” to load a random image.
- Enter a city in the Weather section and click “Get Weather”.
- Select currencies and amount, then click “Get Rates” to convert currencies.
- Click “Get Movies” to see trending movies.
- Enter a GitHub username and click “Get User”.
- Click “Get Joke” for a random joke.
- Select a trivia category and difficulty, then answer the question.

## Screenshots

### Dashboard View

![Dashboard View](/screenshots/js-api-dashboard.png)

## Collaborators

Currently this project was developed independently.  
Future collaborators can be listed here.

Example format:

- Name — Role — GitHub Link
- Magali Bogarin - Developer - https://github.com/mbogarin

---

### Credits

- Classmates and mentors at coding temple

## Technologies

- HTML5 & CSS3
- Vanilla JavaScript (ES6+)
- Fetch API for HTTP requests
- Local Storage caching (currency codes)
- Public APIs:
- Dog API: https://dog.ceo/dog-api/
- Cat API: https://thecatapi.com/
- Open-Meteo Weather API: https://open-meteo.com/
- ExchangeRate API: https://www.exchangerate-api.com/
- TMDB Movie API: https://www.themoviedb.org/
- GitHub API: https://api.github.com/
- JokeAPI: https://v2.jokeapi.dev/
- Open Trivia DB: https://opentdb.com/api_config.php

## Roadmap

- Add search history for weather and currencies.
- Implement pagination for movies.
- Improve error handling and fallback images.
- Add dark mode toggle for better UX.

## Project Structure

### Structure:

```
js-api-dashboard_magali/
│
├── index.html      # Main HTML structure
├── styles.css      # Styling for the dashboard
└── main.js         # JavaScript logic and API interactions
└── images          # Project screenshots
```

## Notes

- Uses local storage caching for currency codes (cached for 1 minute).
- APIs require internet access and include public/free API endpoints.
