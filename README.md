# Personal Brand Content Portal

A focused web portal for managing monthly video content plans, tracking status, and storing meeting notes.

## Features

- **Dashboard**: High-level overview of the current month, content status, and next important dates.
- **Content Plan**: Manage the 4 weekly videos for the month.
- **Video Details**: Deep dive into specific videos to track status, edits, links, and notes.
- **Meeting Notes**: Record and view agendas, summaries, and action items from monthly calls.
- **Settings**: Update client details and monthly themes.

## Tech Stack

- **Framework**: Next.js (App Router)
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Data**: Local JSON file storage (`/data/current_month.json`)

## Getting Started

1.  **Install dependencies:**

    ```bash
    npm install
    ```

2.  **Run the development server:**

    ```bash
    npm run dev
    ```

3.  **Open the app:**
    Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

## Data Management

The application uses a simple file-based storage system located in `data/current_month.json`.
- This file acts as the database.
- Changes made in the UI (updating statuses, saving notes) are written directly to this file.
- **Note**: Ensure the process has write permissions to the `/data` directory.

## Project Structure

- `/app`: Application routes and pages.
- `/components`: Reusable UI components and main layout.
- `/data`: JSON storage file.
- `/lib`: Data access utilities and types.
- `/specs`: Original project specifications.
