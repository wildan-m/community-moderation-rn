# Community Moderation — React Native

A React Native (Expo) application with Firebase backend for community marketplace content moderation. Users can browse listings, report problematic content, and administrators can review reports and take enforcement actions — all in real time.

## Features

- **User authentication** — Email/password sign-in with Firebase Auth, role-based access (user vs admin)
- **Listing feed** — Browseable marketplace listings with category filtering. When a category has no listings, the feed automatically transitions to the "All" tab with a visual notification
- **Report flow** — Two-tap report submission: select a reason, optionally add details, submit. Reports are stored in Firestore with deduplication (one report per user per listing)
- **Admin panel** — Dedicated screen for admins to review incoming reports with full context (reporter, reason, timestamp, status). Filterable by pending/resolved
- **Moderation actions** — Admins can ban users (disables their account), remove listings (soft-delete), or dismiss reports. All actions take effect immediately
- **Firestore security rules** — Enforce access control at the database level: users can only read active listings, only admins can access reports, only admins can ban users or remove content

## Tech Stack

- **React Native** with **Expo** (SDK 52)
- **Firebase v11** modular SDK (Auth, Firestore)
- **React Navigation** (Stack navigator)
- **TypeScript** throughout

## Firestore Data Model

```
users/{userId}
├── email: string
├── displayName: string
├── role: 'user' | 'admin'
├── banned: boolean
└── createdAt: timestamp

listings/{listingId}
├── title: string
├── description: string
├── category: string
├── authorId: string
├── imageUrl: string
├── deleted: boolean
└── createdAt: timestamp

reports/{reportId}
├── listingId: string
├── listingTitle: string
├── reporterId: string
├── reporterEmail: string
├── reason: 'Fake listing' | 'Inappropriate content' | 'Scam' | 'Spam' | 'Other'
├── details: string
├── status: 'pending' | 'reviewed' | 'resolved'
├── action: null | 'ban' | 'remove' | 'dismiss'
├── reviewedBy: string | null
├── createdAt: timestamp
└── resolvedAt: timestamp | null
```

## Setup

### 1. Firebase Project

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Authentication** → Email/Password provider
3. Create a **Firestore Database** (start in production mode)
4. Deploy the security rules from `firestore.rules`
5. Register a Web app and copy the config values

### 2. Environment Variables

```bash
cp .env.example .env
```

Fill in your Firebase config:

```
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

### 3. Seed Data

Create at least one admin user and some listings in Firestore:

**Admin user** — create a Firebase Auth user, then add a Firestore document:

```
users/{uid}
  email: "admin@example.com"
  displayName: "Admin"
  role: "admin"
  banned: false
  createdAt: <timestamp>
```

**Listings** — add documents to the `listings` collection:

```
listings/{auto-id}
  title: "Vintage Desk Lamp"
  description: "Mid-century brass desk lamp, fully restored"
  category: "Furniture"
  authorId: "{some-user-uid}"
  imageUrl: ""
  deleted: false
  createdAt: <timestamp>
```

### 4. Run

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (iOS/Android) or press `w` to open in the browser.

## Project Structure

```
├── App.tsx                  — Root navigator with auth state management
├── screens/
│   ├── LoginScreen.tsx      — Email/password authentication
│   ├── FeedScreen.tsx       — Listing feed with category tabs
│   ├── ReportModal.tsx      — Bottom sheet report submission flow
│   └── AdminScreen.tsx      — Admin report review and moderation
├── components/
│   ├── ListingCard.tsx      — Individual listing card in the feed
│   └── ReportItem.tsx       — Report card with action buttons
├── lib/
│   ├── firebase.ts          — Firebase initialization
│   ├── auth.ts              — Authentication and user profile helpers
│   ├── listings.ts          — Listing queries and soft-delete
│   ├── reports.ts           — Report CRUD and resolution
│   └── users.ts             — User ban/unban operations
├── firestore.rules          — Firestore security rules
└── .env.example             — Required environment variables
```

## License

MIT
