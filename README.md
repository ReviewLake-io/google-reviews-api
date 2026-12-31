# Google Reviews API: get Google reviews in Python and Node (no scraping)

[![CI](https://github.com/ReviewLake-io/google-reviews-api/actions/workflows/ci.yml/badge.svg)](https://github.com/ReviewLake-io/google-reviews-api/actions/workflows/ci.yml)
[![PyPI](https://img.shields.io/pypi/v/reviewlake?label=PyPI&color=2f5bea)](https://pypi.org/project/reviewlake/)
[![npm](https://img.shields.io/npm/v/reviewlake?label=npm&color=2f5bea)](https://www.npmjs.com/package/reviewlake)

Send a Google Maps link and get that business's public Google reviews as JSON, then each new one as it's found.
There's no scraper to run and no Place ID to look up. The examples use the
[ReviewLake reviews API](https://reviewlake.io/sources/google-reviews-api?utm_source=github&utm_medium=google-reviews-api).

**[Get an API key](https://reviewlake.io/contact?utm_source=github&utm_medium=google-reviews-api)** · [Docs](https://docs.reviewlake.io/?utm_source=github&utm_medium=google-reviews-api) · [Python examples](examples/python) · [Node examples](examples/node)

30 days free, on up to 5 locations across 3 review sites. No card needed.

## What you get

- **Any business on Google Maps**, not only profiles you manage.
- **Past reviews first**: the last 12 months are included, and older years can be added.
- **Then only what's new**: new reviews, edits and owner replies, by API or signed webhook.
- **One format for 50+ review sites**, so Tripadvisor or Booking.com needs no new code.

## Quick start

```sh
export REVIEWLAKE_API_KEY="your key"
```

### Python

```sh
pip install reviewlake
```

```python
from reviewlake import ReviewLake

client = ReviewLake()  # reads REVIEWLAKE_API_KEY

client.locations.create(
    client_reference_id="cafe-001",  # your own ID
    listings=[{"publisher": "maps.google.com", "url": "https://maps.app.goo.gl/…"}],
    history_months=12,
)

# Past reviews load in the background: minutes, or up to 40 for a large business. Then:
for review in client.reviews.iterate(client_reference_id="cafe-001", publisher="maps.google.com"):
    print(review["posted_at"], review["rating"], review["text"])
```

### Node.js

```sh
npm install reviewlake
```

```js
import { ReviewLake } from "reviewlake";

const client = new ReviewLake(); // reads REVIEWLAKE_API_KEY

await client.locations.create({
  client_reference_id: "cafe-001", // your own ID
  listings: [{ publisher: "maps.google.com", url: "https://maps.app.goo.gl/…" }],
  history_months: 12,
});

// Past reviews load in the background: minutes, or up to 40 for a large business. Then:
const reviews = client.reviews.iterate({ client_reference_id: "cafe-001", publisher: "maps.google.com" });
for await (const review of reviews) {
  console.log(review.posted_at, review.rating, review.text);
}
```

## Google review fields

```json
{
  "review_id": "rev_0356Kq2xV9mTnB4pLw7RcZ",
  "publisher": "maps.google.com",
  "client_reference_id": "cafe-001",
  "rating": 5.0,
  "text": "Great coffee and quick service.",
  "author_name": "Anita R.",
  "posted_at": "2026-11-21T09:14:03Z",
  "owner_responses": [
    { "author_name": "Corner Café", "text": "Thank you, Anita!", "posted_at": "2026-11-22T08:00:00Z" }
  ],
  "updated_at": "2026-11-23T06:00:12Z"
}
```

This is a made-up review with the main fields.

| Field | What it is |
|---|---|
| `review_id` | Stays the same when the review is edited. Save reviews by it. |
| `rating` | 1 to 5 stars. Every site is on the same 0 to 5 scale. |
| `text` | The review as Google shows it, or `null` for a rating without text. |
| `author_name` | The reviewer's display name. |
| `posted_at` | When it was posted, in UTC. |
| `owner_responses` | The business's replies. |
| `updated_at` | When we last saw it change. |

You also get translation fields and your own metadata: see [Review data](https://docs.reviewlake.io/guides/review-data?utm_source=github&utm_medium=google-reviews-api). Review photos and reviewer profiles aren't included.

## Pagination

`reviews.iterate` fetches every page for you. To page yourself, send `next_cursor` back as `cursor`:

```python
cursor = None
while True:
    page = client.reviews.list(client_reference_id="cafe-001", limit=500, cursor=cursor)
    save(page.data)  # your own code
    if not page.has_more:
        break
    cursor = page.next_cursor
```

To fetch only reviews you don't have yet, pass the last `review_id` you saved to `reviews.sync`. See
[`sync_reviews.py`](examples/python/sync_reviews.py) and [`sync-reviews.js`](examples/node/sync-reviews.js).

## Get new Google reviews by webhook

```python
webhook = client.webhooks.create(
    "https://your-app.example/hooks/reviewlake",
    ["listing.history_loaded", "reviews.new", "reviews.updated"],
)
print(webhook["secret"])  # shown once: store it next to your API key
```

[`webhook.py`](examples/python/webhook.py) (FastAPI) and [`webhook.js`](examples/node/webhook.js) (Express) check the
signature, answer, then handle the reviews. More in
[Review delivery](https://docs.reviewlake.io/guides/webhooks?utm_source=github&utm_medium=google-reviews-api).

## FAQ

### How do I scrape Google reviews with Python?

You don't have to. A Google reviews scraper is code you have to run, and fix when the page changes. With an API you
send the Google Maps link and read JSON, as in the [quick start](#quick-start).

### Does Google have its own reviews API?

Yes, two. The Places API returns up to 5 reviews for any business. The Business Profile API returns all of them, but only
for verified profiles you manage. Our guide covers
[both options and their limits](https://reviewlake.io/blog/google-reviews-api?utm_source=github&utm_medium=google-reviews-api).

### Can I get more than 5 Google reviews?

Yes. You get the public reviews from the last 12 months, and older ones if you ask for them with `history_months`.

### How much does it cost?

You pay $0.006 per successful check of a listing, less from 1,000 listings. Reviews are free. Checked daily, one listing
is $0.18 a month, with a $49 monthly minimum. Older history is a one-off $0.50 per listing per extra year. Tax is extra. See
[Pricing](https://docs.reviewlake.io/guides/pricing?utm_source=github&utm_medium=google-reviews-api).

### Can I export Google reviews to CSV?

Yes: `python get_reviews.py read cafe-001 > reviews.csv`, or `node get-reviews.js read cafe-001 > reviews.csv`.

## Run the examples

| Example | Python | Node.js |
|---|---|---|
| Add a business and export its reviews | [`get_reviews.py`](examples/python/get_reviews.py) | [`get-reviews.js`](examples/node/get-reviews.js) |
| Fetch only new reviews | [`sync_reviews.py`](examples/python/sync_reviews.py) | [`sync-reviews.js`](examples/node/sync-reviews.js) |
| Receive new reviews by webhook | [`webhook.py`](examples/python/webhook.py) | [`webhook.js`](examples/node/webhook.js) |

```sh
cd examples/python
pip install -r requirements.txt
python get_reviews.py add cafe-001 "https://maps.app.goo.gl/…"
python get_reviews.py read cafe-001 > reviews.csv
pytest        # offline, no key needed
```

```sh
cd examples/node
npm install
node get-reviews.js add cafe-001 "https://maps.app.goo.gl/…"
node get-reviews.js read cafe-001 > reviews.csv
npm test      # offline, no key needed
```

## More

- [Google reviews API](https://reviewlake.io/sources/google-reviews-api?utm_source=github&utm_medium=google-reviews-api): coverage, limits and costs
- [reviewlake-python](https://github.com/ReviewLake-io/reviewlake-python) and [reviewlake-node](https://github.com/ReviewLake-io/reviewlake-node): the SDKs
- Questions? [hello@reviewlake.io](mailto:hello@reviewlake.io)

ReviewLake is not affiliated with Google. [MIT licence](LICENSE).
