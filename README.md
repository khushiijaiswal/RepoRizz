# RepoRizz

Type a GitHub username and see their public repositories as a 3D city.

## Features
- Each building is a repository (up to 100, most recently updated)
- Height shows repository size (log scale), colour shows language
- Yellow rooftop light: pushed to in the last 90 days
- Click a building to open the repository
- Drag to rotate, scroll to zoom
- Repo count, total stars and top language

## Tech
HTML, CSS, JavaScript, Three.js, GitHub REST API

## Run
Open `index.html` in a browser (internet required). No build step or API key.

## Limitation
GitHub limits requests made without logging in (60 per hour per IP address).

## Ideas for later
- City vs City comparison
- Language districts
- Save city as an image
