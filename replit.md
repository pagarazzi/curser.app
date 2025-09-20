# Overview

Curser is a full-stack web application that connects clients with verified mystical practitioners for ritual services. The platform operates as a marketplace where clients can find practitioners, book ritual services, track evidence of work performed, and make secure payments through an escrow system. The application emphasizes trust and safety through practitioner verification, evidence tracking with photo validation, and dispute resolution mechanisms.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom theme variables for mystical aesthetic (purple/primary colors, custom fonts)
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management
- **Forms**: React Hook Form with Zod schema validation

## Backend Architecture
- **Framework**: Express.js server with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Authentication**: Replit Auth integration using OpenID Connect with Passport.js
- **Session Management**: Express sessions stored in PostgreSQL using connect-pg-simple
- **API Architecture**: RESTful APIs with structured error handling and logging middleware

## Database Design
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **Schema Management**: Drizzle migrations in `/migrations` directory
- **Key Entities**:
  - Users (required for Replit Auth)
  - Practitioners with verification status and performance metrics
  - Ritual types and requests
  - Evidence tracking with image URLs and verification status
  - Client actions and progress tracking
  - Reviews and dispute resolution system

## File Upload & Storage
- **Service**: Google Cloud Storage integration
- **Access Control**: Custom object ACL system with group-based permissions
- **Upload Method**: Direct-to-cloud uploads using presigned URLs via Uppy dashboard

## Authentication & Authorization
- **Provider**: Replit Auth with OpenID Connect
- **Session Management**: Server-side sessions with PostgreSQL storage
- **Middleware**: `isAuthenticated` middleware for protected routes
- **User Management**: Automatic user creation/updates on login

# External Dependencies

## Core Infrastructure
- **Database**: Neon PostgreSQL serverless database
- **Authentication**: Replit Auth service
- **File Storage**: Google Cloud Storage with Replit sidecar integration

## Payment Processing
- **Service**: Stripe integration (optional, can be disabled)
- **Features**: Customer creation, subscription management, payment processing
- **Implementation**: React Stripe.js components for frontend, Stripe SDK for backend

## AI Services
- **Provider**: Google Gemini AI (gemini-2.0-flash-preview-image-generation)
- **Usage**: Ritual evidence image generation with custom prompts
- **Rate Limiting**: 5 requests per hour per user

## Third-Party Libraries
- **UI Framework**: Radix UI primitives with Shadcn/ui components
- **File Upload**: Uppy with AWS S3 adapter for Google Cloud Storage
- **Fonts**: Google Fonts (DM Sans, Fraunces, Fira Code, Architects Daughter)
- **Development**: Vite with React plugin, ESBuild for production builds

## Optional Integrations
- **Replit Development**: Cartographer and dev banner plugins for development environment
- **Error Handling**: Replit runtime error modal for development