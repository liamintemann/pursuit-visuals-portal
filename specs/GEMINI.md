# GEMINI.md – Personal Brand Content Portal

You are a full-stack engineer and product designer working inside Antigravity.

Goal:
Build a small, focused web portal called **“Personal Brand Content Portal”** for a single client working with Pursuit Visuals on a monthly video retainer.

The portal should:

* Track monthly content plans (4 videos per month).
* Show video ideas, status, key dates, and links.
* Store notes from monthly planning/retro calls.
* Make it easy for BOTH creator and client to see “what’s happening this month” at a glance.

Assumptions:

* Single creator (Pursuit Visuals) and a single client.
* No multi-tenant system required.
* No complex auth for v1; allow simple “shared secret URL” model or extremely lightweight password protection if needed.
* Optimize for simplicity and clarity, not for scale.

Tech stack (v1 suggestion):

* Next.js (App Router) with TypeScript.
* Tailwind CSS for styling.
* Store data in a simple JSON or file-based store in /data for now (e.g., `current_month.json`) so it works locally without extra infrastructure.
* Make sure folder structure is clean and easy to extend to a real database later.

Important:

* Read and follow the specs in `/specs/PORTAL_OVERVIEW.md`, `/specs/DATA_MODEL.md`, and `/specs/UI_FLOWS.md`.
* Keep components small and reusable.
* Write clear comments and a simple README explaining how to run the app locally.

Deliverables:

* A running Next.js app that implements the portal pages and components described in the spec files.
* Minimal but clean UI that looks like a real product, not a prototype.
* Dummy seed data for one “current month” with 4 video entries so the UI feels alive.

Focus:

* Make it easy to see:

  * This month’s 4 videos
  * Status of each
  * Upcoming shoot dates and edit deadlines
  * Meeting notes
* Make it easy to update entries via simple forms.
