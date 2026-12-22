# 三色玉米 Tres Maíces: concept restaurant site

An invented Mexican restaurant, built by Tidewright to show table ordering from both sides, in Chinese and English. Not a real business. No order is made, no money is taken, and everything stays in the visitor's own browser.

**Guests** scan a code at the table, choose white, blue or red corn, order for each seat or to share, and watch the dishes land on a picture of their table. They send orders to the kitchen, follow progress, call someone over, and split the bill three ways.
**The kitchen** (`#kitchen`) gets each order as a ticket with seat, corn, salsa, notes and allergies, moves it along, and marks dishes sold out. Tables 3 and 11 are sample data.

Plain HTML, CSS and JavaScript with no build step. Put the folder on any static host.

- `data.js`: menu, prices (in pence), allergens, sample tickets and all wording
- `app.js`: ordering, the table picture, bill splitting and the kitchen
- `#table-12` opens the site as table 12, so each table's QR code can point to its own address

Two tabs in the same browser stay in step. Separate phones don't, because there is no server.

## Allergens
The dishes and their allergens are invented for the demo. A real restaurant must check every recipe and cover all the allergens its local law lists (14 in the UK), not only the seven here.

## Licences
Smiley Sans, Passion One and Albert Sans are under the SIL Open Font License. `display-zh.woff2` holds only the characters used on the site, so rebuild it if you add Chinese headings. The dishes are 3D renders made for this site.

## To turn it into a real one
Add a server so phones and kitchen share orders, a payment provider, a staff login for the kitchen, checked allergen data, photographs of the real food, and privacy and terms pages. Then remove the three `CONCEPT MARKER` items and the sample tickets.
