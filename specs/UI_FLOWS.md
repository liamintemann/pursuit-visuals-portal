# UI_FLOWS – Personal Brand Content Portal

## Overall UX

* Simple, single-client portal.
* Top navigation with:

  * Dashboard
  * Content Plan
  * Meeting Notes
  * Settings

You can keep navigation as a horizontal menu at the top or a small sidebar.

---

## Page: Dashboard

### Purpose

Give a fast, high-level view of the current month and content status.

### Content & Layout

* Header:

  * Month label (e.g., “January 2025”)
  * Theme (if any)
* “Next Important Date” card:

  * Show the closest upcoming `shoot_date` or `publish_target_date` from the 4 videos.
* Status Summary:

  * Small badges or counts, e.g.:

    * Planning: 1
    * In Edit: 2
    * Ready: 1
* List of the 4 videos:

  * Compact cards:

    * Title
    * Status pill
    * Target week or date
  * Each card links to that Video Detail page.
* Link to Meeting Notes:

  * “View this month’s meeting notes” button.

---

## Page: Content Plan

### Purpose

Let users see the 4 videos for the month in a bit more detail, at a glance.

### Layout

Option A – List View:

* Four vertically stacked cards.

Each card shows:

* Title
* Objective
* Platforms (icons or short labels)
* Status pill
* Shoot date
* Target publish date

Controls:

* “Add/Update video” button (opens a simple form).
* Clicking a card opens the Video Detail page.

For v1, allow simple editing:

* A form to create or update a VideoItem with all fields:

  * Title, objective, description, dates, links, notes, status dropdown.

---

## Page: Video Detail

### Purpose

Deep dive into one VideoItem.

### Layout

* Header:

  * Title
  * Status dropdown
  * Platforms badges
* “Meta” section:

  * Objective
  * Month label
* “Concept” section:

  * Description
  * Shot ideas
* “Dates” section:

  * Shoot date
  * Edit deadline
  * Publish target date
* “Links” section:

  * Draft link (URL)
  * Final link (URL)
* “Comments” section:

  * Two text areas:

    * Client comments
    * Creator notes
* Save button:

  * On submit, update JSON data accordingly.

---

## Page: Meeting Notes

### Purpose

Store and reference the monthly planning/retro call.

### Layout

* Basic info:

  * Title (e.g., “January Planning & Retro”)
  * Date/time
  * Location
* Agenda:

  * Text area or read-only text for v1.
* Summary:

  * Text area summarizing key outcomes.
* Action items:

  * Text area or simple bullet list field.
* Link back:

  * Button: “Back to Dashboard”.

For editing:

* Single form to edit `agenda`, `summary`, and `action_items`.
* Keep it simple: one Save button.

---

## Page: Settings

### Purpose

Basic client info and month theme.

### Fields

* Client name
* Instagram handle
* TikTok handle
* Month theme (string)
* Freeform notes

This page can write to the same JSON file as the rest of the data.

---

## UI Style Notes

* Use Tailwind for spacing, typography, and layout.
* Aim for:

  * A neutral, slightly premium style.
  * Plenty of whitespace.
  * Clear hierarchy of headings and labels.
* Buttons:

  * One primary button style (e.g., for “Save”, “Add Video”).
  * One subtle secondary button style.

---

## Interactions

* No complex modals required for v1; simple pages and forms are enough.
* Keep navigation snappy:

  * Dashboard → Video → Back.
  * Dashboard → Meeting Notes.
  * Content Plan → Video Detail.

The goal: the creator and client can open this portal and, within 10–20 seconds, know exactly what is happening with this month’s four videos.
