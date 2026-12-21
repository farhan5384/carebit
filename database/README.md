# Database setup (Oracle 19c / 21c XE)

| File | What it does |
|---|---|
| [`schema.sql`](schema.sql) | Creates tables, sequences, constraints, a trigger and a procedure |
| [`seed.sql`](seed.sql) | Adds demo departments, doctors, schedules, medicines, tests and one account per role |

## Steps

1. Install Oracle Database (the free XE edition is enough) with SQL*Plus.
2. Create an empty user for the app. Connect to the pluggable database as `system` (`sqlplus system@localhost/XEPDB1` on XE, or your own service name) and run (choose your own password):
   ```sql
   CREATE USER carebit IDENTIFIED BY your_password;
   GRANT CONNECT, RESOURCE, UNLIMITED TABLESPACE TO carebit;
   ```
3. Load the schema and the demo data from this folder:
   ```bash
   sqlplus carebit/your_password@localhost/orcl @schema.sql
   sqlplus carebit/your_password@localhost/orcl @seed.sql
   ```
   Replace `orcl` with your service name (`XEPDB1` on Oracle XE) both here and in `DB_CONNECT_STRING`.
4. Copy `server/.env.example` to `server/.env` and set `DB_USER`, `DB_PASSWORD`, `DB_CONNECT_STRING` and `JWT_SECRET`.

## Demo accounts

| Role | E-mail | Password |
|---|---|---|
| Patient | demo.patient@example.com | Patient@123 |
| Doctor | demo.doctor@example.com | Doctor@123 |
| Admin | demo.admin@example.com | Admin@123 |

These are for local testing only. The app replaces a plain-text password from `seed.sql` with a hash the first time that account logs in.
