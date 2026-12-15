# White Lady Travel

Nicola Maxwell’s travel stories, accommodation picks, restaurants and things to do, with the Turtleman comic archive.

## Local preview

From the repository root run `python3 -m http.server 8000` and open [localhost:8000](http://localhost:8000/). The site uses plain HTML, CSS and JavaScript. No build step is required.

## Editing the blog

* Edit `guides.js` for the stories, places, travel tips and booking questions. The entries appear in file order.
* The homepage and the layout are in `index.html` and `travel.css`. The scrolling feed, search, maps, galleries and comic reader are in `journal.js`.
* The main portrait is `nicola.webp`. Gallery photographs are in `photos/`.
* Comic descriptions are in `archive.js`, the page search index is in `pages.js` and the artwork is in `trips/`.

The site can be served from the root of a static host. This is a standalone copy. Changes here do not automatically update the separately hosted ChatGPT Site.
