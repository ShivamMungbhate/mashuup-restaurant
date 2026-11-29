# Mashuup Cafe - Restaurant Website and Owner Dashboard

A full-stack restaurant website and admin portal for **Mashuup Cafe**, a 100% Pure Veg street food cafe in Chhindwara, Madhya Pradesh.

## Live Site
https://mashuup-restaurant.vercel.app

## Admin Dashboard
https://mashuup-restaurant.vercel.app/admin

## Features
- Dynamic Menu: 12 categories, 60+ items with images, prices, dietary tags
- Admin Dashboard: full CRUD for menu items, categories, gallery, hours, contact
- Role-based Permissions: Super Admin can delete admin accounts; regular admins can add or edit
- Photo Gallery & Logo Upload: zoom/crop image picker backed by Vercel Blob
- Opening Hours Management: per-day open/close time configuration
- Contact and Location: phone, email, address, Instagram, Google Maps embed
- WhatsApp Integration: direct customer chat link
- 100% Pure Veg: all menu items are vegetarian
- Responsive Design: mobile-first, works on all screen sizes

## Tech Stack
- Next.js 15 (App Router)
- Prisma ORM + PostgreSQL (Neon)
- Tailwind CSS (green and white theme)
- Vercel + Vercel Blob (hosting & image uploads)

## Environment Variables
Set these in .env (for local development) and in Vercel Settings -> Environment Variables:
- DATABASE_URL: PostgreSQL connection string
- JWT_SECRET: Session token secret key (at least 32 characters)
- BLOB_READ_WRITE_TOKEN: Vercel Blob token for image uploads
- SEED_ADMIN_EMAIL: Initial admin email used by prisma/seed.ts
- SEED_ADMIN_PASSWORD: Initial admin password used by prisma/seed.ts (at least 12 characters)
- RESEND_API_KEY: (Optional) Resend API key for OTP emails
- NEXT_PUBLIC_APP_URL: App base URL

## Local Setup
1. Install dependencies: 
pm install
2. Configure .env with the environment variables above
3. Push database schema: 
px prisma db push
4. Seed initial data: 
px prisma db seed
5. Start dev server: 
pm run dev

## Restaurant Info
- Name: Mashuup Cafe - Street Eats and Sips
- Location: Near Pola Ground, Poonam Chamber, Chhindwara, Madhya Pradesh
- Phone: +91 9009310300
- Email: mashupfoodcart@gmail.com
- Instagram: mashuupcafe_
