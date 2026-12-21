# CareBit: Hospital Management System

![CI](https://github.com/farhan5384/carebit/actions/workflows/ci.yml/badge.svg)

A full-stack web app that brings patients, doctors and administrators onto one platform, covering appointments, diagnostic tests, pharmacy and billing. Built with React, Node.js/Express and Oracle Database.

> *Database course project (Level 2, Term 2), Department of CSE, BUET*
> **Developed by Md. Farhan Sadik** · CSE '22

**Jump to:** [Screenshots](#screenshots) · [Features](#features) · [Tech stack](#tech-stack) · [Getting started](#getting-started)

## Highlights

- **Three roles, one system:** separate workflows for patients, doctors and administrators
- **Connected billing:** consultation, test and pharmacy charges come together in one place
- **Secure by design:** hashed passwords, signed tokens and role-based access
- **Reproducible setup:** every push builds the database from scratch and runs an end-to-end API test

## Screenshots

### Public pages

| Home | Departments |
|---|---|
| ![Home](screenshots/home.jpg) | ![Departments](screenshots/departments.jpg) |

| Diagnostic tests | Pharmacy |
|---|---|
| ![Diagnostic tests](screenshots/diagnostic-tests.jpg) | ![Pharmacy](screenshots/pharmacy.jpg) |

### Patient

| Dashboard | Appointment booking |
|---|---|
| ![Dashboard](screenshots/patient-dashboard.jpg) | ![Appointment booking](screenshots/patient-booking.jpg) |

| Test history | Billing |
|---|---|
| ![Test history](screenshots/patient-test-history.jpg) | ![Billing](screenshots/patient-billing.jpg) |

![My appointments](screenshots/patient-appointments.jpg)

### Doctor

![Doctor dashboard with health blog](screenshots/doctor-dashboard.jpg)

### Admin

| Admin dashboard | Report generation |
|---|---|
| ![Admin dashboard](screenshots/admin-dashboard.jpg) | ![Report generation](screenshots/admin-reports.jpg) |

| Pharmacy inventory | Billing |
|---|---|
| ![Pharmacy inventory](screenshots/admin-pharmacy.jpg) | ![Billing](screenshots/admin-billing.jpg) |

![Appointment scheduling](screenshots/admin-appointments.jpg)

## Features

**Patients**
- Register and log in
- Browse departments and doctor profiles
- Book appointments, follow upcoming and past ones, and cancel pending requests
- Book diagnostic tests and view booking history
- Buy medicines from the pharmacy
- View and pay consultation, test and pharmacy bills

**Doctors**
- Dashboard with pending appointment requests by date
- Approve appointments, which assigns a serial number and adds the fee to the patient's bill
- Write and manage health blogs

**Administrators**
- Manage the pharmacy: add and edit medicines, update stock, see recent sales
- View bills and record counter payments
- Search patient records
- Approve or reject appointment requests
- Approve or reject diagnostic test bookings and generate reports

**Security**
- Passwords are stored as salted scrypt hashes
- Private and write endpoints require a signed token and check the user's role and ownership

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, Vite, React Router, React Bootstrap, styled-components |
| Backend | Node.js, Express 5, JSON Web Tokens |
| Database | Oracle Database (node-oracledb) |

## Project structure

```
client/     React app (src/, Admin/, Doctor/)
server/     Express API (routes/, controllers/, database/)
database/   schema.sql, seed.sql and setup guide
```

## Getting started

Requirements: Git, Node.js 20 or later and Oracle Database (19c, or the free 21c XE). First follow the [database setup guide](database/README.md) (schema, demo data and demo accounts), then:

```bash
git clone https://github.com/farhan5384/carebit.git
cd carebit

# Backend
cd server
npm install
cp .env.example .env   # Windows: copy .env.example .env
                       # then fill in your database details
npm start              # http://localhost:5000

# Frontend, in a second terminal (from the carebit folder)
cd client
npm install
npm run dev             # open http://localhost:5173
```

## Roadmap

- Move the API base URL to an environment variable
- Tests for the React pages
- Online payment gateway and hospital admission module

## Author

**Md. Farhan Sadik** · BUET CSE '22

Designed and built solo, from the database schema to the user interface.
