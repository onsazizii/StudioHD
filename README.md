# StudioHD

## Move from MongoDB to PostgreSQL

The application uses Prisma with PostgreSQL; there is no Mongoose dependency. The steps below copy existing MongoDB records to PostgreSQL.

1. Back up the MongoDB database and create an empty PostgreSQL database.
2. Set `DATABASE_URL` to the PostgreSQL connection string and `MONGODB_URI` to the existing MongoDB connection string in `.env.local`. Set `JWT_SECRET` and, optionally, `OPENAI_API_KEY`. See `.env.example`.
3. Run `npm install` and `npm run db:push` to create the PostgreSQL schema. Do not point this at a database containing data you need to keep; the transfer script only writes into an empty target.
4. Run `npm run db:migrate:mongodb` to copy users, services, packs, availability, reservations, tariff rules, and galleries. The script preserves existing IDs and aborts if the PostgreSQL target is not empty. Keep the MongoDB backup until you have verified the app and data.
5. Deploy with `DATABASE_URL` and remove `MONGODB_URI` after the transfer is complete. Run `npm run dev`.

New gallery uploads store the image bytes in the PostgreSQL `photos` table. Existing MongoDB gallery photo records are preserved as metadata; the transfer does not download or copy externally stored image files.

## App operations

Register a user, then promote the account to `administrateur` with `node scripts/promote-admin.mjs your-email@example.com`. Sign in again and open `http://localhost:3000/admin`.

For an existing account whose password was entered directly into the database, reset it with `npm run user:reset-password -- your-email@example.com`. Enter the new password in the terminal prompts; the command stores a bcrypt hash and preserves the account role.

The booking page lets clients choose a database service, then select an existing pack or create a custom pack. A selected service and pack are priced additively. Manage reusable add-ons in **Admin → Options**; options can be global or linked to specific services and packs. Existing pack-specific JSON options remain supported. Unlisted requests are saved for a separate studio quote and are not included in the estimate; customer-entered prices are not accepted.

After updating the Prisma schema, run `npm run db:push` against the intended PostgreSQL database to add the options table and reservation quote fields. All booking choices share hourly times from 9:00 AM through 3:00 AM the next day. The calendar marks and disables dates where every scheduled time is unavailable; dates without published times can still be requested. The current booking form does not use an AI/ML estimate; that can be integrated later.

The legacy pack-suggestion API still requires an OpenAI API key and `OPENAI_MODEL` (optional; defaults to `gpt-4o-mini`), but it is not used by the current booking form.
