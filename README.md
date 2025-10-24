# LinkWise

A smart bookmarking web app for saving and organizing web links, where users sign in via Google to access their personal collection. Each saved link is automatically processed to generate a summary and relevant tags.

## Getting Started

This is a Next.js project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

First, set up your Firebase project and environment variables.

### Environment Variables

Create a `.env.local` file in the root of your project and add the following configuration from your Firebase project settings:

```
# Firebase Config
# You can find these values in your Firebase project settings.
# https://console.firebase.google.com/
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### Running the Development Server

Then, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.
