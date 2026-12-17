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

## Sharing and search

Each trip has its own static page in `guide/`, with a preview image in `og/`, so shared links unfurl with a picture and search engines can index every trip. `sitemap.xml` and `robots.txt` point search engines at them.

After editing `guides.js`, rebuild these from the repository root with `python3 tools/build_pages.py` (needs Pillow: `pip install Pillow`). The site address used in the tags is set at the top of that script.

## Original issue 33 PDF

The 37 pages load directly as images in the comic viewer. For the original PDF, `trips/33/Issue_33.html` loads six parts in order and presents the complete file for reading or downloading. Serve the site over HTTP or HTTPS so the browser can fetch them.

To restore the original file locally from a checkout, run this command from the repository root.

```sh
cat trips/33/Issue_33.pdf.part0[0-5] > Issue_33.pdf
```

The SHA-256 of the original 17,282,847-byte file is `098c09c983f2de1bc8596137036bfa7da8a590a10e8578e2010dabc6bef51895`.
