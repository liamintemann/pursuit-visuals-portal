# DATA_MODEL – Personal Brand Content Portal

The goal is to keep the data model simple and file-backed for v1.

## Entities

### 1. Client

Even though this is single-client, define it for clarity.

Fields:

* `id`: string
* `name`: string
* `instagram_handle`: string
* `tiktok_handle`: string
* `notes`: string (optional)

### 2. MonthPlan

Represents a single month of content.

Fields:

* `id`: string (e.g., "2025-01")
* `label`: string (e.g., "January 2025")
* `theme`: string (optional; e.g., “Foundations of your story”)
* `start_date`: ISO date string
* `end_date`: ISO date string
* `client_id`: string (FK to Client)
* `notes`: string (general notes for the month)
* `meeting_id`: string (FK to Meeting, optional)
* `videos`: array of VideoItem IDs (or embedded objects for v1)

### 3. VideoItem

Each of the 4 videos for the month.

Fields:

* `id`: string
* `month_plan_id`: string
* `title`: string (short hook-style title, e.g., “Why I Started My Practice”)
* `objective`: string (e.g., “build authority”, “show behind-the-scenes”, “soft offer”)
* `platforms`: array of strings (e.g., ["Instagram", "TikTok"])
* `description`: string (longer explanation of the concept)
* `shot_ideas`: string (freeform, for B-roll ideas, framing, etc.)
* `status`: enum string

  * Allowed values:

    * "Planning"
    * "Scheduled"
    * "Filmed"
    * "In Edit"
    * "Ready"
    * "Posted"
* `shoot_date`: ISO date string (optional)
* `edit_deadline`: ISO date string (optional)
* `publish_target_date`: ISO date string (optional)
* `draft_link`: string (URL, optional)
* `final_link`: string (URL, optional)
* `client_comments`: string (optional)
* `creator_notes`: string (optional)
* `lifestyle`: object (optional)
  * `messaging_angle`: string (e.g. "Lifestyle By Design")
  * `emotional_tone`: string (e.g. "Grounded", "Excited")
  * `brand_pillar`: string (e.g. "Gratitude")
  * `series_name`: string (e.g. "Market Moments")
  * `series_episode`: number
  * `broll_needs`: string (e.g. "Drone shot of Main St")
  * `aspect_ratio`: string (e.g. "9:16")
  * `caption_draft`: string
  * `cta_text`: string
  * `cta_strength`: string (e.g. "soft", "medium", "strong")

### 4. Meeting

The monthly planning/retro call.

Fields:

* `id`: string
* `month_plan_id`: string
* `title`: string (e.g., “January Planning & Retro”)
* `date_time`: ISO date-time string
* `location`: string (e.g., “Zoom”, “In person – office”)
* `agenda`: string
* `summary`: string
* `action_items`: string (or an array of simple items if desired)

## File-Based Storage (v1)

We can keep it very simple with JSON files:

* `/data/client.json`

  * Single client object.

* `/data/current_month.json`

  * Contains:

    * `monthPlan` object
    * `videos` array
    * `meeting` object

Example structure for `/data/current_month.json`:

```json
{
  "client": {
    "id": "client-1",
    "name": "Client Name",
    "instagram_handle": "@client.ig",
    "tiktok_handle": "@client.tt",
    "notes": ""
  },
  "monthPlan": {
    "id": "2025-01",
    "label": "January 2025",
    "theme": "Foundations of your story",
    "start_date": "2025-01-01",
    "end_date": "2025-01-31",
    "client_id": "client-1",
    "notes": "Focus on origin story and credibility this month.",
    "meeting_id": "meeting-1"
  },
  "meeting": {
    "id": "meeting-1",
    "month_plan_id": "2025-01",
    "title": "January Planning & Retro",
    "date_time": "2025-01-05T10:00:00",
    "location": "Zoom",
    "agenda": "Review December, define January themes, pick 4 videos.",
    "summary": "We decided to focus on origin story, one BTS, one authority clip, one soft offer.",
    "action_items": "Liam to draft 4 video ideas; client to send location preferences."
  },
  "videos": [
    {
      "id": "video-1",
      "month_plan_id": "2025-01",
      "title": "Why I Started What I Do",
      "objective": "build authority",
      "platforms": ["Instagram", "TikTok"],
      "description": "Short talking-head explaining why you started your work, with lifestyle B-roll layered in.",
      "shot_ideas": "Sit-down A-roll + walking through your environment. Cut to detail shots.",
      "status": "Planning",
      "shoot_date": "2025-01-10",
      "edit_deadline": "2025-01-14",
      "publish_target_date": "2025-01-16",
      "draft_link": "",
      "final_link": "",
      "client_comments": "",
      "creator_notes": "Test two different hooks in the first 3 seconds."
    }
  ]
}
```

This model should be sufficient for Antigravity/Gemini to implement the portal with simple reading and writing of JSON for v1.
