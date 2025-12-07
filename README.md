# Personal Brand Content Portal

A modern content management portal built with Next.js for managing monthly video content retainers.

## Features

- **Content Planning**: 4-slot monthly video plan with smart allocation
- **Request System**: Client requests with automatic slot/extra detection
- **Approval Workflow**: Admin review for client requests
- **File Management**: Upload and organize project files
- **Messaging**: Built-in client-creator communication
- **Billing Integration**: Stripe integration for payments
- **Calendar View**: Timeline visualization of video production

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: Cookie-based auth with middleware
- **Data Storage**: File-based JSON (easy to migrate to database)
- **Payments**: Stripe

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd anne-monthly-content-proposal

# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local
# Edit .env.local with your values
```

### Environment Variables

Create a `.env.local` file with:

```bash
# Authentication
ADMIN_PASSWORD=your_admin_password
CLIENT_PASSWORD=your_client_password

# Stripe (optional for development)
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
```

### Running Locally

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

Visit `http://localhost:3000` and log in with your credentials.

## Project Structure

```
/app                    # Next.js app router pages
  /plan                 # Content plan (main dashboard)
  /video/[id]           # Video detail page  
  /approvals            # Admin approval queue
  /files                # File management
  /billing              # Stripe integration
  /calendar             # Timeline view
  /login                # Authentication
/components             # Reusable UI components
  /ui                   # Base UI primitives
/lib                    # Utilities and business logic
  /storage.ts           # Data layer (JSON file-based)
  /auth.ts              # Authentication logic
  /validation.ts        # Input sanitization & validation
  /stripe.ts            # Payment processing
/data                   # JSON data files
  /current_month.json   # Active month data
/middleware.ts          # Auth & security middleware
```

## Security Features

- ✅ Input sanitization (XSS prevention)
- ✅ Content Security Policy headers
- ✅ CSRF protection via Next.js
- ✅ Authentication middleware
- ✅ Role-based access control
- ✅ Error handling in all server actions

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import in Vercel
3. Set environment variables
4. Deploy!

### Other Platforms

```bash
# Build for production
npm run build

# The output will be in .next/
# Deploy as a standard Next.js app
```

## Data Migration

Currently uses file-based storage (`/data/current_month.json`) for simplicity.

To migrate to a database:
1. Replace `lib/storage.ts` implementations
2. Keep the same interfaces/types
3. All other code remains unchanged

## License

Proprietary - All rights reserved

## Support

For issues or questions, contact [your-email]
