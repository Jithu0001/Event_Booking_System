# Event Ticket Booking System

A full-stack Event Ticket Booking System built as part of the **Incubyte TDD Assessment**. The application is designed to allow users to discover events, book tickets, manage their bookings, and cancel bookings. Administrators can manage events and increase ticket availability.

The project focuses on RESTful API development, database management, authentication, business-rule enforcement, automated testing, and Test-Driven Development (TDD).

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Business Rules](#business-rules)
- [Testing](#testing)
- [Screenshots](#screenshots)
- [My AI Usage](#my-ai-usage)
- [Git and Version Control](#git-and-version-control)
- [Assessment Deliverables](#assessment-deliverables)

---

## Project Overview

The Event Ticket Booking System provides a platform where users can register, authenticate, browse events, and book tickets.

The backend is built using Node.js and Express.js, with MongoDB as the database. JWT-based authentication secures protected endpoints, while role-based authorization restricts administrative operations.

The booking workflow maintains ticket availability and prevents overbooking. Booking creation and cancellation use MongoDB transactions to keep booking records and event inventory consistent.

The project follows a layered architecture to separate routes, controllers, services, models, middleware, and validation logic.

## Features

### Authentication and Authorization

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected API endpoints.
- Role-based access control for administrators and regular users.
- Admin account initialization through a seed script.

### Event Management

- Create events (Admin only).
- Retrieve events.
- Retrieve an event by ID.
- Update event details (Admin only).
- Delete events (Admin only).
- Add seats to existing events (Admin only).
- Prevent duplicate event codes.

### Ticket Booking

- Book tickets for available events.
- Validate ticket quantities.
- Prevent booking when insufficient seats are available.
- Prevent bookings for past events.
- Store booking details, including ticket quantity and price information.
- Preserve the ticket price at the time of booking.
- Retrieve bookings belonging to the authenticated user.
- Retrieve an individual booking.

### Booking Cancellation

- Allow users to cancel their own bookings.
- Prevent users from cancelling another user's booking.
- Allow cancellation only before the event starts.
- Restore cancelled tickets to the event's available inventory.
- Prevent multiple cancellations of the same booking.
- Use database transactions to maintain consistency.

### Seat Management

- Allow administrators to increase event capacity.
- Increase total seats and available seats together.
- Preserve the number of already-booked seats.
- Validate seat quantities before updating inventory.

---

## Technology Stack

| Category | Technology |
|---|---|
| Runtime | Node.js |
| Backend Framework | Express.js |
| Language | JavaScript |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password Hashing | bcryptjs |
| Request Validation | Joi |
| Testing Framework | Jest |
| API Testing | Supertest |
| Environment Configuration | dotenv |
| Development | Nodemon |

**Frontend:** React, HTML5, CSS3, and Tailwind CSS are the technologies specified by the assessment. Update this section with the actual frontend implementation and dependencies.

---

## Project Architecture

The backend follows a layered architecture.

```text
server/
│
├── src/
│   ├── config/
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   └── bookingController.js
│   │
│   ├── middleware/
│   │   ├── authenticate.js
│   │   ├── authorize.js
│   │   ├── validateRequest.js
│   │   └── errorHandler.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Event.js
│   │   └── Booking.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   └── bookingRoutes.js
│   │
│   ├── services/
│   │   ├── authService.js
│   │   ├── eventService.js
│   │   └── bookingService.js
│   │
│   ├── seed/
│   │   └── adminSeeder.js
│   │
│   ├── utils/
│   │
│   ├── validators/
│   │
│   ├── app.js
│   └── server.js
│
├── tests/
│   ├── unit/
│   └── integration/
│
├── .env.example
├── .env.test.example
├── package.json
└── README.md
```

### Architecture Responsibilities

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints and middleware |
| Controllers | Handle HTTP requests and responses |
| Services | Implement business logic |
| Models | Define MongoDB schemas |
| Middleware | Authentication, authorization, and validation |
| Validators | Validate incoming request data |
| Config | Database and application configuration |
| Tests | Verify service logic and API behaviour |

---

## Prerequisites

Before running the project, ensure that the following are installed:

- Node.js (LTS version recommended).
- npm.
- MongoDB Atlas account or a MongoDB replica-set deployment.
- Git.

MongoDB transactions require a replica set. MongoDB Atlas supports this requirement.

---

## Getting Started

### 1. Clone the Repository

```bash
git clone <YOUR_PUBLIC_REPOSITORY_URL>
cd <YOUR_PROJECT_DIRECTORY>
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the backend root directory.

Use `.env.example` as a reference.

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_development_mongodb_connection_string

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d

ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password
```

Replace the placeholder values with your own configuration.

Never commit actual credentials or environment files to Git.

### 4. Configure the Test Environment

Create `.env.test` using `.env.test.example`.

Configure a separate test database:

```env
NODE_ENV=test
MONGODB_URI=your_test_mongodb_connection_string
JWT_SECRET=your_test_jwt_secret
JWT_EXPIRES_IN=1d
```

Use a separate database for automated tests to avoid modifying development data.

### 5. Seed the Initial Admin Account

Run the admin seed script using the project's configured seeding command.

If no script is configured, execute the seeder directly:

```bash
node src/seed/adminSeeder.js
```

Use the admin credentials configured in the development environment.

---

## Running the Application

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The backend runs on the port configured in the environment variables.

Default local API base URL:

```text
http://localhost:5000
```

---

## Frontend Setup

The assessment requires a React single-page application using HTML5, CSS3, and Tailwind CSS.

After implementing the frontend, document its actual directory and setup commands here.

Example:

```bash
cd client
npm install
npm run dev
```

The frontend should provide:

- Registration and login.
- Upcoming events dashboard.
- Event search and filtering.
- Ticket booking.
- My Bookings page.
- Booking cancellation.
- Administrative event management.
- Administrative seat management.

---

## API Documentation

Base URL:

```text
http://localhost:5000/api
```

All protected endpoints require a valid JWT access token:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Authentication

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | Public |
| POST | `/auth/login` | Authenticate a user | Public |

### Events

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/events` | Create an event | Admin |
| GET | `/events` | Retrieve events | Authenticated |
| GET | `/events/:id` | Retrieve an event | Authenticated |
| PATCH | `/events/:id` | Update an event | Admin |
| DELETE | `/events/:id` | Delete an event | Admin |
| POST | `/events/:id/add-seats` | Increase event capacity | Admin |

### Bookings

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/bookings` | Create a booking | Authenticated |
| GET | `/bookings/my-bookings` | Retrieve the user's bookings | Authenticated |
| GET | `/bookings/:id` | Retrieve a booking | Owner |
| POST | `/bookings/:id/cancel` | Cancel a booking | Owner |

### Example: Create a Booking

```http
POST /api/bookings
```

Request body:

```json
{
  "eventId": "EVENT_ID",
  "quantity": 2
}
```

### Example: Add Seats

```http
POST /api/events/EVENT_ID/add-seats
```

Request body:

```json
{
  "seats": 50
}
```

### Example: Cancel a Booking

```http
POST /api/bookings/BOOKING_ID/cancel
```

The authenticated user can cancel only their own booking, subject to the event start-time restriction.

> **API compatibility note:** The assessment specifies `POST /api/events/:id/book`, `GET /api/bookings/me`, `PUT /api/events/:id`, and `GET /api/events/search`. The current backend routes documented above use different paths or methods for some of these operations. Add the required routes or aliases before submission if strict endpoint compatibility is expected.

---

## Business Rules

The system enforces the following rules:

1. **Unique Event Code:** Every event must have a unique event code. Duplicate event codes are rejected.
2. **Valid Ticket Quantity:** Ticket quantities must be whole numbers greater than or equal to one.
3. **Seat Availability:** A booking cannot exceed the available seat count.
4. **No Past Events:** Events that have already started cannot be booked.
5. **Booking Price Snapshot:** Each booking stores the ticket price at the time of booking.
6. **Booking Ownership:** Users can access and cancel only their own bookings.
7. **Cancellation Deadline:** A booking can only be cancelled before its event starts.
8. **No Duplicate Cancellation:** A cancelled booking cannot be cancelled again.
9. **Inventory Restoration:** Successful cancellation restores the corresponding seats.
10. **Admin Authorization:** Only administrators can create, update, delete events, and add seats.

---

## Testing

The project uses Jest for unit testing and Supertest for integration testing.

### Run All Tests

```bash
npm test
```

### Run Unit Tests

```bash
npm test -- tests/unit
```

### Run Integration Tests

```bash
npm test -- tests/integration
```

### Run a Specific Test File

```bash
npm test -- tests/unit/cancellationAndAddSeats.test.js
```

```bash
npm test -- tests/integration/cancellationAndAddSeats.test.js
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Generate Test Coverage

```bash
npm run test:coverage
```

### Test Strategy

The test suite is organized into two categories:

**Unit Tests**
- Validate service-layer business logic.
- Test successful operations and failure scenarios.
- Verify input validation and error handling.
- Mock database interactions where appropriate.

**Integration Tests**
- Verify API endpoints using Supertest.
- Test authentication and authorization.
- Validate booking and cancellation workflows.
- Verify seat inventory changes.
- Test invalid requests and database-related behaviour.

### Test Report

Add the actual output generated by your test run here before submission.

| Test Category | Result |
|---|---|
| Authentication | Update after execution |
| Event Management | Update after execution |
| Booking | Update after execution |
| Booking Cancellation | Update after execution |
| Seat Management | Update after execution |
| Total Tests | Update after execution |

Do not report tests as passed until they have been executed successfully.

---

## Screenshots

Add screenshots of the completed application in this section.

Recommended screenshots:

### 1. Login and Registration

<!-- Add login and registration screenshots here -->

### 2. Upcoming Events Dashboard

<!-- Add events dashboard screenshot here -->

### 3. Event Search and Filtering

<!-- Add event search screenshot here -->

### 4. Ticket Booking

<!-- Add booking screenshot here -->

### 5. My Bookings

<!-- Add my bookings screenshot here -->

### 6. Admin Dashboard

<!-- Add admin dashboard screenshot here -->

### 7. Event and Seat Management

<!-- Add event management screenshot here -->

---

## My AI Usage

AI tools were used as development assistants throughout this assessment. Their use was focused on improving development efficiency, exploring implementation approaches, generating test scenarios, and debugging issues.

### AI Tools Used

**ChatGPT**

ChatGPT was used as an AI development assistant during the implementation of this project.

### How I Used AI

I used ChatGPT for the following development activities:

- **Project Planning:** Discussed backend architecture, folder structure, API responsibilities, and implementation milestones.
- **TDD Guidance:** Used AI assistance to identify test scenarios and structure unit and integration tests around the Red-Green-Refactor workflow.
- **Backend Development:** Discussed implementation approaches for authentication, event management, booking operations, and cancellation workflows.
- **Debugging:** Shared test failures and implementation issues to investigate their root causes and evaluate possible fixes.
- **Database Operations:** Explored MongoDB and Mongoose behaviour, including transactions and atomic inventory updates.
- **Validation and Error Handling:** Reviewed validation scenarios, HTTP status codes, and error-handling approaches.
- **Documentation:** Used AI assistance to organize project documentation and prepare the README.

### My Reflection on AI Usage

AI assistance helped me explore implementation alternatives, identify edge cases, and work through debugging problems more efficiently. It was particularly useful when designing test scenarios for booking and cancellation, where inventory consistency and concurrent operations require careful consideration.

However, I treated AI-generated suggestions as guidance rather than automatically accepting them. I reviewed the proposed implementations, adapted them to the existing project structure, and used tests to verify the behaviour.

This experience reinforced that AI can improve development productivity, but understanding the underlying code, validating assumptions, and taking responsibility for the final implementation remain essential.

### AI Conversation History

As required by the assessment, the original AI conversation history used during this project is maintained separately in the repository's `prompts/` directory.

```text
prompts/
├── <original-chat-export-1>
├── <original-chat-export-2>
└── <additional-original-chat-exports>
```

Keep the original exports unchanged. Do not replace them with summaries or edited versions. If a tool cannot export its history, include a complete copy of the conversation in a file named after the tool.

---

## Git and Version Control

Git was used to track development progress through incremental commits.

The assessment expects a clear development history that demonstrates the Test-Driven Development workflow.

### TDD Workflow

The project follows the Red-Green-Refactor cycle:

1. **Red:** Write a test for the expected behaviour and verify that it fails.
2. **Green:** Implement the minimum functionality required to pass the test.
3. **Refactor:** Improve the implementation while keeping the tests passing.

### Commit Convention

Use clear, descriptive commit messages:

```text
test: add booking service unit tests

feat: implement ticket booking functionality

fix: prevent duplicate booking cancellation

refactor: improve event service validation

test: add integration tests for seat management
```

### AI Co-authorship

For every commit where AI assistance was used, include the required co-author trailer at the end of the commit message, following the assessment instructions.

Example:

```bash
git commit -m "feat: implement booking cancellation

Implemented booking cancellation with ownership validation
and transactional seat restoration.

Co-authored-by: AI Tool Name <AI@users.noreply.github.com>"
```

Use the appropriate AI tool name and valid co-author email format. Do not claim AI co-authorship for commits where AI was not used.

---

## Assessment Deliverables

Before submitting, verify that the repository includes:

- [ ] Public GitHub repository or verified Git bundle.
- [ ] Backend implementation.
- [ ] React frontend implementation.
- [ ] Comprehensive README documentation.
- [ ] Screenshots of the completed application.
- [ ] Test report with actual execution results.
- [ ] Mandatory `My AI Usage` section.
- [ ] Original AI conversation exports in the `prompts/` directory.
- [ ] AI co-author trailers on AI-assisted commits.
- [ ] No committed environment files, credentials, or secrets.
- [ ] A fresh repository created specifically for this assessment.

### Optional

- Deployed application URL.
- API documentation or Postman collection.

---

## Submission

### Option 1: GitHub Repository

Submit the public GitHub repository URL.

### Option 2: Git Bundle

Commit all changes and generate a Git bundle from the repository root:

```bash
git bundle create <your-full-name>.bundle --all
```

Verify the bundle:

```bash
git bundle verify <your-full-name>.bundle
```

Submit the verified bundle according to the assessment instructions.

---

**Built as part of the Incubyte TDD Assessment — Event Ticket Booking System.**