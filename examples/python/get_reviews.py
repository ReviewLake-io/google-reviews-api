"""Add a business by its Google Maps link, then export its Google reviews as CSV.

python get_reviews.py add cafe-001 "https://maps.app.goo.gl/…"
python get_reviews.py read cafe-001 > reviews.csv
"""

import csv
import sys

from reviewlake import APIError, ReviewLake

GOOGLE = "maps.google.com"
COLUMNS = ["review_id", "posted_at", "rating", "author_name", "text", "owner_reply"]


def add_business(client, reference, maps_url):
    return client.locations.create(
        client_reference_id=reference,
        listings=[{"publisher": GOOGLE, "url": maps_url}],
        history_months=12,  # included; older years have a one-off price
    )


def write_csv(client, reference, out):
    writer = csv.DictWriter(out, COLUMNS, extrasaction="ignore")
    writer.writeheader()
    count = 0
    for review in client.reviews.iterate(client_reference_id=reference, publisher=GOOGLE):
        replies = review["owner_responses"]
        writer.writerow({**review, "owner_reply": replies[0]["text"] if replies else ""})
        count += 1
    return count


def main(args):
    match args:
        case ["add", reference, maps_url]:
            location = add_business(ReviewLake(), reference, maps_url)
            print(f"Added {location['location_id']}. Its reviews load in the background.")
        case ["read", reference]:
            count = write_csv(ReviewLake(), reference, sys.stdout)
            print(f"{count} reviews", file=sys.stderr)
        case _:
            sys.exit(__doc__)


if __name__ == "__main__":
    try:
        main(sys.argv[1:])
    except APIError as error:  # e.g. no business with that ID yet
        sys.exit(str(error))
