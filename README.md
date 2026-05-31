# ChipWorks — Semiconductor Customer Onboarding Portal

A full-stack Next.js application for onboarding new customers in the semiconductor industry.

## Features

- **5-Step Onboarding Wizard** — Company Profile, Technical Requirements, Compliance/Legal, Product Interest, Review & Submit
- **Customer Dashboard** — Track application status, view assigned FAE
- **Admin Portal** — Review applications, update status, assign Field Application Engineers
- **NDA Management** — Digital NDA acknowledgement with timestamps
- **Export Control** — ECCN classification and end-use declarations
- **Authentication** — Email/password with role-based access (Customer / Admin)

## Quick Start

### Prerequisites

1. Install **Node.js 18+**: https://nodejs.org/en/download
2. Restart your terminal after installation

### Setup

```powershell
# Navigate to project directory
cd "semiconductor-onboarding"

# Install dependencies + setup database
npm run setup
```

This single command will:
- Install all npm dependencies
- Generate the Prisma client
- Create the SQLite database and apply schema
- Seed 3 demo customers + 1 admin user

### Run

```powershell
npm run dev
```

Open **http://localhost:3000**

---

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@chipworks.com | Admin@1234 |
| Customer (Approved) | techdesign@nanocore.io | Customer@1 |
| Customer (In Review) | engineering@voltedge.de | Customer@2 |
| Customer (Pending) | cto@quantumfab.sg | Customer@3 |

---

## App Structure

```
/ ................... Landing page
/auth/register ...... New customer registration
/auth/login ......... Sign in
/onboarding/1 ....... Step 1: Company Profile
/onboarding/2 ....... Step 2: Technical Requirements
/onboarding/3 ....... Step 3: Compliance & Legal
/onboarding/4 ....... Step 4: Product Interest
/onboarding/5 ....... Step 5: Review & Submit
/dashboard .......... Customer status dashboard
/admin .............. Admin overview + stats
/admin/customers .... All customers table
/admin/customers/[id] Customer detail + actions
```

## Tech Stack

- **Next.js 14** (App Router, Server Components, API Routes)
- **TypeScript**
- **Tailwind CSS** (utility-first styling)
- **Prisma + SQLite** (zero-config database)
- **NextAuth.js** (JWT sessions)
- **React Hook Form + Zod** (validated forms)
- **Lucide React** (icons)
