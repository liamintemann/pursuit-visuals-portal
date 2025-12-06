# PORTAL_OVERVIEW – Personal Brand Content Portal

## Purpose

This portal supports a monthly personal brand content retainer between Pursuit Visuals and a single client.

Every month they:

* Have a planning/retro call.
* Decide on 4 video concepts (1 per week).
* Agree on shoot dates and delivery dates.
* Execute, edit, and post.

The portal is the single source of truth for that plan.

## Core User Roles

For v1, treat both as “simple” users:

* **Creator (Liam / Pursuit Visuals)**

  * Creates and updates the monthly plan.
  * Adds and edits video ideas, statuses, and notes.
* **Client**

  * Views the plan.
  * Adds comments or simple notes to each video.
  * Can see meeting notes and dates.

No complex permissions needed beyond “edit vs view” toggles we can hardcode or later protect.

## Core Objects

1. **Month Plan**

   * Represents a single calendar month of work.
   * Contains the 4 video entries and related notes.
   * One active Month Plan at a time.

2. **Video Item**

   * A single piece of planned content (one concept).
   * Optimized for Instagram Reels and TikTok.
   * Has status, dates, notes, links, and responsibilities.

3. **Meeting**

   * The monthly planning/retro call.
   * Includes date/time, location/medium (Zoom, in-person), agenda, and summary notes.

4. **Notes**

   * Freeform notes for the month overall (direction, themes, priorities).

## High-Level Features

1. **Dashboard**

   * Snapshot of the current month:

     * Month name and theme.
     * Next upcoming shoot date.
     * Status summary of the 4 videos (e.g., 1 Planning, 2 In Edit, 1 Ready).
     * Quick link to meeting notes.

2. **Content Plan / Calendar View**

   * A list or calendar showing the 4 videos.
   * Each video card shows:

     * Title (hook/idea)
     * Status
     * Target week or publish date
   * Click to open a detailed Video page.

3. **Video Detail Page**

   * Full view of a single Video Item:

     * Title / hook
     * Platform focus (IG, TikTok, both)
     * Objective (e.g., authority, engagement, offer)
     * Concept description
     * Shot ideas / notes
     * Key dates (shoot date, edit deadline, target post date)
     * Status (enum)
     * Links to draft and final files (URLs)
     * Simple comment area (creator + client).

4. **Meeting Notes Page**

   * Contains:

     * Date/time and location of the monthly call.
     * Agenda points.
     * Summary of decisions.
     * Action items for the month.

5. **Settings / Meta (Simple)**

   * Text fields for:

     * Client name
     * Client Instagram handle
     * Client TikTok handle
   * Optionally, a simple field for the “theme” of the current month.

## Non-Goals (for v1)

* No analytics, views, or engagement stats.
* No multi-client system or complex auth.
* No file uploads; we only store external links (e.g., Google Drive, Dropbox, Frame.io).

The portal is a planning and coordination tool for this single-client retainer.
