# Blood Pressure Monitor

A Progressive Web App (PWA) for tracking blood pressure and pulse measurements. It allows users to record measurements, review their history, and monitor trends through statistics and charts.

## Features

- Record systolic and diastolic blood pressure and pulse.
- Edit and delete existing measurements.
- Browse and sort measurement history.
- View charts and average readings over the last 7, 14, or 30 days.
- Store data locally and use the app offline.
- Synchronize measurements across devices using Supabase.
- Support anonymous accounts and email-based authentication.
- Install the application as a PWA.

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Supabase
- Dexie.js (IndexedDB)
- Recharts
- Vitest

## Getting Started

Clone the repository and install dependencies:

```bash
git clone https://github.com/KacperKiec/blood_preasure_monitor.git
cd blood_preasure_monitor
npm install
```

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Start the development server:

```bash
npm run dev
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run Oxlint |
| `npm test` | Run tests |

## Data Synchronization

Measurements are stored locally using IndexedDB and synchronized with Supabase when an internet connection is available. The application uses Supabase Authentication to manage user sessions and access to cloud data.

## Disclaimer

This application is intended for personal health tracking and informational purposes only. It is not a medical device and should not be used as a substitute for professional medical advice or diagnosis.