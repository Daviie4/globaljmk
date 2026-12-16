# Global JMK Auto

A Nuxt website for the Global JMK Auto vehicle inventory in Mombasa, Kenya.

## Pages

- `/` — Home
- `/inventory` — Search and filter available vehicles
- `/vehicles/:id` — Vehicle details
- `/about` — About Global JMK Auto
- `/financing` — Indicative payment calculator
- `/sell` — Vehicle valuation enquiry
- `/contact` — Contact details and FAQs

## Development

Install dependencies and start the local development server:

```powershell
npm install
npm run dev
```

If PowerShell cannot find `npm` and Node.js is installed with `fnm`, add the active
Node installation to the current terminal's `PATH` before running the commands.

Create a production build with `npm run build`, or preview it locally with
`npm run preview`.

## Updating vehicles

Vehicle listings and their photos are stored in `data/vehicles.json`. The home
page highlights selected listings, and the inventory search, make/body-type
filters, and sort options use the same data. Vehicle sale prices are not included
in the listings. The financing calculator accepts a price entered by the visitor.
