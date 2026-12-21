# CareBit

A full-stack hospital management web app for patients, doctors and administrators, built with React, Express and Oracle Database.

> **BUET CSE, Level 2 Term 2 — Database Project**
> Developed by **Md. Farhan Sadik** (Student ID: 2205060, Batch 2022)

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

### Doctor

![Doctor dashboard with health blog](screenshots/doctor-dashboard.jpg)

### Admin

| Admin dashboard | Report generation |
|---|---|
| ![Admin dashboard](screenshots/admin-dashboard.jpg) | ![Report generation](screenshots/admin-reports.jpg) |

## Features

**Patients**
- Register and log in
- Browse departments and doctor profiles
- Book appointments
- Book diagnostic tests and view booking history
- Buy medicines from the pharmacy
- View and pay bills

**Doctors**
- Dashboard with pending appointment requests by date
- Approve appointments, which assigns a serial number and adds the fee to the patient's bill
- Write and manage health blogs

**Administrators**
- Approve or reject diagnostic test bookings
- Generate diagnostic test reports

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

Requirements: Node.js 18 or later and Oracle Database. First follow the [database setup guide](database/README.md) (schema, demo data and demo accounts), then:

```bash
# Backend
cd server
npm install
cp .env.example .env   # then fill in your database details
npm start              # http://localhost:5000

# Frontend, in a second terminal
cd client
npm install
npm run dev
```

## Roadmap

- Show appointment and test bills in the patient billing page (pharmacy bills work today)
- Build the admin billing, pharmacy, patient records and appointment sections
- Replace the sample entries in the patient's Upcoming / Past appointment tabs with real data
- Hash user passwords with bcrypt
- Require authentication on all write endpoints
- Move the API base URL to an environment variable

## Author

Designed and developed as a solo project.
