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
- `/admin/login` — Private inventory administration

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

## Admin portal setup

The admin portal uses Supabase Auth and Postgres, with Cloudinary for managed
vehicle image uploads.

1. In Supabase SQL Editor, run `supabase/schema.sql`, then `supabase/seed.sql`.
   The seed imports the current 28 vehicles and their existing image URLs without
   vehicle prices.
2. Copy `.env.example` to `.env`. Add the Supabase project URL and anon key, and
   the Cloudinary cloud name, API key, and API secret. Never put a Supabase
   service-role key or Cloudinary API secret in client-side code.
3. Create an admin user in Supabase Auth. Promote that user by setting
   `app_metadata` to include `{"role":"admin"}`. In the Supabase SQL Editor, you
   can promote the account with:

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
     || '{"role":"admin"}'::jsonb
   where email = 'your-admin-email@example.com';
   ```

   Admin access and database writes are enforced by the SQL row-level security
   policies.
4. Set `NUXT_PUBLIC_CATALOG_SOURCE=supabase` to serve published vehicles from
   Supabase. The default `json` source keeps the bundled catalog active until
   setup is complete.
5. Restart Nuxt and sign in at `/admin/login`.

The admin portal can create and edit vehicles, publish or unpublish listings,
and upload or remove photos. Public catalog responses only include published
vehicle fields and photos.

If Supabase reports `permission denied for table vehicles` or
`permission denied for table vehicle_images`, rerun `supabase/schema.sql` in the
SQL Editor. It applies the required table grants while keeping row-level
security enabled.
