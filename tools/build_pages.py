#!/usr/bin/env python3
"""Build the shareable, indexable trip pages for White Lady Travel.

Run from the repository root after editing guides.js:

    python3 tools/build_pages.py

It writes, from guides.js:
  guide/<slug>.html   one static page per trip, with Open Graph and Twitter
                      card tags, JSON-LD and the full trip text, so search
                      engines can index it and links unfurl with a preview
  og/<slug>.jpg       a 1200 x 630 preview image for each trip
  og/default.jpg      the preview image for the home page
  sitemap.xml         every trip page plus the home page
  robots.txt          allows everything and points to the sitemap

The slug matches the travel journal's own anchors (#guide-<slug>), so each
page links straight back to the same trip inside the main site.
Needs Pillow (pip install Pillow).
"""
import html
import json
import re
import unicodedata
from datetime import date
from pathlib import Path
from urllib.parse import quote

from PIL import Image, ImageDraw, ImageFont, ImageOps

SITE = "https://maxi8765.github.io/White-lady-travel/"
NAME = "White Lady Travel"
AUTHOR = "Nicola Maxwell"
ROOT = Path(__file__).resolve().parent.parent
MONTHS = "January February March April May June July August September October November December".split()
INK, RED, CREAM = (25, 55, 47), (173, 68, 41), (246, 241, 230)

FONT_DIRS = ["/usr/share/fonts/truetype/crosextra", "/usr/share/fonts/truetype/dejavu"]


def font(names, size):
    for d in FONT_DIRS:
        for n in names:
            p = Path(d) / n
            if p.exists():
                return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()


SERIF = ["Caladea-Regular.ttf", "DejaVuSerif.ttf"]
ITALIC = ["Caladea-Italic.ttf", "DejaVuSerif-Italic.ttf"]
BOLD = ["Carlito-Bold.ttf", "DejaVuSans-Bold.ttf"]


def fold(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def when(d):
    return (MONTHS[int(d[4:6]) - 1] + " " if len(d) > 4 else "") + d[:4]


def load():
    s = (ROOT / "guides.js").read_text(encoding="utf8")
    guides = json.loads(s[s.index("["): s.rindex("]") + 1])
    js = (ROOT / "journal.js").read_text(encoding="utf8")
    block = js[js.index("const captions={"):]
    block = block[: block.index("}") + 1]
    captions = {int(k): v for k, v in re.findall(r"(\d+):'([^']*)'", block)}
    return guides, captions


def wrap(draw, text, fnt, width):
    lines, line = [], ""
    for word in text.split():
        trial = (line + " " + word).strip()
        if draw.textlength(trial, font=fnt) <= width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def card(path, eyebrow, heading, sub, picture):
    W, H = 1200, 630
    im = Image.new("RGB", (W, H), CREAM)
    if picture is not None:
        pic = ImageOps.fit(picture.convert("RGB"), (500, H), centering=(0.5, 0.4))
        im.paste(pic, (W - 500, 0))
    d = ImageDraw.Draw(im)
    x, maxw = 60, (W - 500 - 110) if picture is not None else W - 120
    d.rectangle([0, 0, 12, H], fill=RED)
    y = 70
    d.text((x, y), eyebrow.upper(), font=font(BOLD, 24), fill=RED)
    y += 60
    big = font(SERIF, 72)
    for ln in wrap(d, heading, big, maxw)[:3]:
        d.text((x, y), ln, font=big, fill=INK)
        y += 82
    if sub:
        it = font(ITALIC, 40)
        y += 10
        for ln in wrap(d, sub, it, maxw)[:2]:
            d.text((x, y), ln, font=it, fill=RED)
            y += 50
    d.text((x, H - 80), NAME, font=font(SERIF, 34), fill=INK)
    path.parent.mkdir(exist_ok=True)
    im.save(path, "JPEG", quality=80, optimize=False, progressive=True)


def describe(g):
    text = " ".join(p for p in g["body"].split("¶") if p)
    if len(text) > 155:
        text = text[:152].rsplit(" ", 1)[0] + "…"
    return text or f"{g['place']}, {g['country']}: where to stay, where to eat and what to do."


def share_links(url, title):
    u, t = quote(url, safe=""), quote(title, safe="")
    return [
        ("WhatsApp", f"https://wa.me/?text={t}%20{u}"),
        ("Facebook", f"https://www.facebook.com/sharer/sharer.php?u={u}"),
        ("X", f"https://x.com/intent/post?url={u}&text={t}"),
        ("Email", f"mailto:?subject={t}&body={u}"),
    ]


PAGE = """<!doctype html>
<html lang="en-AU">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title_tag}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="{name}">
<meta property="og:title" content="{og_title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_AU">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{og_title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{image}">
<meta name="theme-color" content="#19372f">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
<script type="application/ld+json">{ld}</script>
<style>
body{{margin:0;background:#fffdf7;color:#19372f;font:17px/1.6 Georgia,serif}}
.wrap{{max-width:760px;margin:0 auto;padding:22px 20px 60px}}
header{{margin-bottom:22px}}header a{{color:#19372f;text-decoration:none;font:bold 26px Georgia,serif}}
small{{display:block;color:#ad4429;font:bold 12px/1.4 Arial,sans-serif;letter-spacing:2px;text-transform:uppercase}}
h1{{font:normal 44px/1.1 Georgia,serif;letter-spacing:-.03em;margin:12px 0 4px}}
h2{{font:italic normal 28px/1.2 Georgia,serif;letter-spacing:-.02em;margin:28px 0 8px}}
.plan{{background:#f5f1e7;border-top:3px solid #ad4429;padding:4px 22px 16px;margin-top:20px}}
.plan section{{padding:14px 0;border-top:1px solid #d0d2c6}}.plan section:first-child{{border:0}}
.plan strong{{display:block;font-size:19px;margin-top:4px}}.plan p{{margin:4px 0 0;font:15px/1.5 Arial,sans-serif}}
.ask p{{font:italic 19px/1.4 Georgia,serif!important}}
figure{{margin:22px 0}}figure img{{width:100%;height:auto;border-radius:2px}}figcaption{{font:13px Arial,sans-serif;color:#555}}
.share{{display:flex;flex-wrap:wrap;gap:10px;margin:30px 0 0;padding-top:18px;border-top:1px solid #d0d2c6;font:14px Arial,sans-serif}}
.share a,.share button{{color:#19372f;border:1px solid #19372f;border-radius:3px;padding:8px 13px;background:none;font:inherit;cursor:pointer;text-decoration:none}}
.share a:hover,.share button:hover{{background:#19372f;color:#fff}}
.back{{display:inline-block;margin-top:26px;background:#19372f;color:#fff;padding:14px 20px;border-radius:3px;font:bold 15px Arial,sans-serif;text-decoration:none}}
</style>
<div class="wrap">
<header><a href="../">{name}</a></header>
<main>
<small>{country} · {when}</small>
<h1>{place}</h1>
{figure}
<div class="plan">{plan}</div>
<h2>{title}</h2>
{body}
<p><a class="back" href="../#guide-{slug}">Read it in the travel journal</a></p>
<div class="share" aria-label="Share this trip"><button type="button" id="native" hidden>Share</button>{links}<button type="button" id="copy">Copy link</button></div>
</main>
</div>
<script>
const url={url_js},title={title_js},n=document.getElementById('native'),c=document.getElementById('copy')
if(navigator.share){{n.hidden=false;n.onclick=()=>navigator.share({{title,url}}).catch(()=>{{}})}}
c.onclick=()=>navigator.clipboard.writeText(url).then(()=>{{c.textContent='Link copied'}},()=>{{prompt('Copy this link',url)}})
</script>
<!-- Cloudflare Web Analytics --><script defer src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{{"token": "318589241fe44265bc02ce779039217b"}}'></script><!-- End Cloudflare Web Analytics -->
</html>
"""


def section(label, name, note, cls=""):
    if not name:
        return ""
    note_html = f"<p>{html.escape(note)}</p>" if note else ""
    return f'<section{cls}><small>{label}</small><strong>{html.escape(name)}</strong>{note_html}</section>'


def build():
    guides, captions = load()
    (ROOT / "guide").mkdir(exist_ok=True)
    (ROOT / "og").mkdir(exist_ok=True)
    portrait = Image.open(ROOT / "nicola.webp")
    card(ROOT / "og/default.jpg", "Nicola Maxwell · Turtlewoman", "Where to stay. What to do.",
         "Travel stories, hotels and restaurants", portrait)
    keep = {"default.jpg"}
    urls = [SITE]
    for g in guides:
        slug = g["date"] + "-" + fold(g["place"]).replace(" ", "-")
        url = f"{SITE}guide/{slug}.html"
        photo = (g.get("photos") or [None])[0]
        if photo is not None:
            pic = Image.open(ROOT / f"photos/{photo}.webp")
        elif g.get("comic") and (ROOT / f"trips/{g['comic']}/cover.webp").exists():
            pic = Image.open(ROOT / f"trips/{g['comic']}/cover.webp")
        else:
            pic = portrait
        card(ROOT / f"og/{slug}.jpg", f"{g['country']} · {when(g['date'])}", g["place"], g["title"], pic)
        keep.add(f"{slug}.jpg")
        image = f"{SITE}og/{slug}.jpg"
        desc = describe(g)
        og_title = f"{g['place']}: {g['title']}"
        plan = (section("Where to stay", g["h"], g["hd"]) + section("Where to eat", g["f"], g["fd"])
                + section("What to do", g["a"], g["ad"])
                + (f'<section class="ask"><small>Ask before booking</small><p>“{html.escape(g["t"])}”</p></section>' if g["t"] else ""))
        for s in g.get("stays") or []:
            plan += section("Airbnb", s.get("name"), s.get("tip"))
        figure = ""
        if photo is not None:
            cap = captions.get(photo, g["place"])
            pw, ph = pic.size
            figure = (f'<figure><img src="../photos/{photo}.webp" alt="{html.escape(cap)}" width="{pw}" height="{ph}">'
                      f"<figcaption>{html.escape(cap)}</figcaption></figure>")
        body = "".join(f"<p>{html.escape(p)}</p>" for p in g["body"].split("¶") if p)
        links = "".join(f'<a href="{html.escape(h)}" target="_blank" rel="noopener">{n}</a>'
                        for n, h in share_links(url, og_title))
        ld = {
            "@context": "https://schema.org", "@type": "Article",
            "headline": og_title, "description": desc, "url": url, "image": image,
            "inLanguage": "en-AU",
            "author": {"@type": "Person", "name": AUTHOR},
            "publisher": {"@type": "Organization", "name": NAME, "url": SITE},
            "contentLocation": {"@type": "Place", "name": f"{g['place']}, {g['country']}"},
            "isPartOf": {"@type": "WebSite", "name": NAME, "url": SITE},
        }
        page = PAGE.format(
            title_tag=html.escape(f"{og_title} | {NAME}"), og_title=html.escape(og_title),
            desc=html.escape(desc), url=url, image=image, name=NAME,
            ld=json.dumps(ld, ensure_ascii=False).replace("</", "<\\/"),
            country=html.escape(g["country"]), when=when(g["date"]), place=html.escape(g["place"]),
            title=html.escape(g["title"]), figure=figure, plan=plan, body=body, slug=slug, links=links,
            url_js=json.dumps(url), title_js=json.dumps(og_title, ensure_ascii=False),
        )
        (ROOT / f"guide/{slug}.html").write_text(page, encoding="utf8")
        urls.append(url)
    # Remove pages and images for trips that no longer exist.
    live = {u.rsplit("/", 1)[1] for u in urls[1:]}
    for f in (ROOT / "guide").glob("*.html"):
        if f.name not in live:
            f.unlink()
    for f in (ROOT / "og").glob("*.jpg"):
        if f.name not in keep:
            f.unlink()
    today = date.today().isoformat()
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += [f"<url><loc>{u}</loc><lastmod>{today}</lastmod></url>" for u in urls]
    sm.append("</urlset>")
    (ROOT / "sitemap.xml").write_text("\n".join(sm) + "\n", encoding="utf8")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}sitemap.xml\n", encoding="utf8")
    print(f"Built {len(urls) - 1} trip pages")


if __name__ == "__main__":
    build()
