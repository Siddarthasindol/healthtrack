# HealthTrack – Patient Symptom Tracker

HealthTrack is a web-based patient symptom tracking application built using Next.js, TypeScript, and Supabase. It allows patients to record symptoms, rate their severity, and monitor symptom history over time.

The application provides a structured way for patients to maintain symptom records that can be useful when discussing health concerns with healthcare professionals.

---

## 1. Features

- **Patient Registration and Login:** Patients can create accounts and securely log in.
- **Symptom Recording:** Record symptom descriptions and severity levels from 1 to 10.
- **Input Validation:** Prevent empty descriptions, descriptions longer than 200 characters, and invalid severity values.
- **Symptom History:** View previously recorded symptoms with timestamps.
- **Patient-specific Records:** Retrieve records belonging to the authenticated patient.
- **Symptom Analytics:** Visualize daily average symptom severity over the last 30 days using a line chart.
- **Error Handling:** Display appropriate messages for invalid inputs, authentication errors, and network failures.
- **Persistent Storage:** Store symptom records in a Supabase PostgreSQL database.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Frontend and API routes |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS | UI styling |
| Supabase | PostgreSQL database and authentication |
| Recharts | Symptom trend visualization |
| Vitest | Automated unit testing |
| ESLint | Code quality checks |

## 3. Project Structure

```text
healthtrack/
├── app/
│   ├── api/
│   │   └── symptoms/
│   │       └── route.ts
│   ├── login/
│   │   └── page.tsx
│   ├── register/
│   │   └── page.tsx
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── SymptomChart.tsx
│   └── SymptomChartClient.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   └── server.ts
│   ├── symptomValidation.ts
│   └── symptomValidation.test.ts
├── public/
├── .env.local
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## 4. Database Design

HealthTrack uses Supabase PostgreSQL for persistent storage.

### Patient Profiles Table

Stores patient account information.

| Field | Description |
|---|---|
| user_id | Unique user ID linked to Supabase Authentication |
| patient_code | Unique patient identification code |
| full_name | Patient's full name |
| role | User role |
| created_at | Account creation timestamp |

### Symptom Logs Table

Stores patient symptom records.

| Field | Description |
|---|---|
| id | Unique symptom record ID |
| patient_id | ID of the patient who recorded the symptom |
| symptom | Symptom description |
| severity | Symptom severity from 1 to 10 |
| recorded_at | Timestamp when the symptom was recorded |
| created_at | Record creation timestamp |

### Database Design Decisions

- Each symptom record is associated with a patient ID.
- Patient IDs are linked to authenticated Supabase users.
- Severity is stored as an integer between 1 and 10.
- Timestamps use PostgreSQL `TIMESTAMPTZ`.
- An index on patient ID and recorded timestamp supports patient-specific history retrieval.
- Row Level Security (RLS) is enabled to restrict access to patient records.

## 5. Getting Started

### Prerequisites

Install the following:

- Node.js
- npm
- Git
- A Supabase account

### Step 1: Clone the Repository

```bash
git clone https://github.com/Siddarthasindol/healthtrack.git
cd healthtrack
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env.local` file in the project root.

Add your Supabase project credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Replace the placeholder values with the credentials from your Supabase project.

**Security note:** Never upload `.env.local`, Supabase secret keys, or service-role keys to GitHub.

### Step 4: Configure Supabase

1. Create a project in Supabase.
2. Open the SQL Editor.
3. Create the `patient_profiles` and `symptom_logs` tables with the fields described in the Database Design section.
4. Configure the required foreign keys, constraints, and patient/timestamp index.
5. Enable Row Level Security on the relevant tables.
6. Configure policies to allow authenticated patients to access their own records.
7. Configure the new-user profile trigger used by patient registration.
8. Enable Supabase Authentication for email and password login.

The database must have the same schema, trigger, and policies as the application implementation.

### Step 5: Run the Development Server

```bash
npm run dev
```

Open the application in your browser:

http://localhost:3000

## 6. API Documentation

**Base endpoint:**

`/api/symptoms`

The API supports POST and GET requests.

### POST – Create a Symptom Record

Creates a new symptom record for the authenticated patient.

**Request body:**

```json
{
  "symptom": "Headache",
  "severity": 5
}
```

**Validation rules:**

- Symptom description must be a string.
- Symptom description cannot be empty or contain only spaces.
- Maximum symptom description length is 200 characters.
- Severity must be an integer between 1 and 10.
- The patient ID is obtained from the authenticated user session, not from frontend input.

**Response codes:**

| HTTP Status | Description |
|---|---|
| 201 | Symptom recorded successfully |
| 400 | Invalid input |
| 401 | User is not authenticated |
| 500 | Server or database error |

### GET – Retrieve Symptom History

Retrieves symptom records for the authenticated patient.

**Functionality:**

- Identifies the authenticated patient.
- Retrieves only that patient's symptom records.
- Returns symptom descriptions, severity values, and timestamps.
- Sorts records by timestamp in ascending order.

**Response codes:**

| HTTP Status | Description |
|---|---|
| 200 | Symptom history retrieved successfully |
| 401 | User is not authenticated |
| 500 | Server or database error |

## 7. Symptom Analytics

HealthTrack uses Recharts to display a line chart showing daily average symptom severity over the last 30 days.

The chart:

- Uses a severity scale from 0 to 10.
- Calculates the average severity when multiple symptoms are recorded on the same day.
- Displays symptom severity trends over time.
- Shows an informative message when no symptom records are available.

## 8. Testing

HealthTrack includes automated unit tests using Vitest.

### Run Automated Tests

```bash
npm test
```

### Validation Test Cases

The automated tests cover:

1. Accepting valid symptom data.
2. Rejecting empty symptom descriptions.
3. Rejecting whitespace-only descriptions.
4. Rejecting descriptions longer than 200 characters.
5. Rejecting severity below 1.
6. Rejecting severity above 10.
7. Accepting severity 1.
8. Accepting severity 10.
9. Rejecting decimal severity.
10. Rejecting non-numeric severity.

**Automated test result during development: 10 tests passed.**

### Run Code Quality Checks

```bash
npm run lint
```

### Create a Production Build

```bash
npm run build
```

## 9. Key Design Decisions

1. **Next.js API Routes:** Used to implement backend functionality without requiring a separate backend server.
2. **Supabase PostgreSQL:** Used for persistent storage of patient profiles and symptom records.
3. **Supabase Authentication:** Used to identify authenticated patients.
4. **Server-side Validation:** Input validation is performed before inserting symptom records into the database.
5. **Shared Validation Logic:** A reusable validation function is used by the API and automated tests.
6. **Patient-specific Data Access:** Patient IDs are derived from the authenticated session to avoid trusting client-provided IDs.
7. **Timestamp Sorting:** Symptom records are retrieved in ascending timestamp order.
8. **Recharts:** Used to visualize daily average symptom severity.
9. **Row Level Security:** Used to restrict database access based on authenticated user permissions.

## 10. AI Usage Disclosure

AI tools were used as development assistants during the development of HealthTrack.

### AI Tools Used

- **ChatGPT:** Used for project planning, implementation guidance, debugging, code explanations, testing guidance, and documentation.
- **Google Antigravity:** Used as an AI-assisted development tool during the project workflow.

### Areas Where AI Assistance Was Used

- Planning the application structure and development workflow.
- Assistance with Next.js, React, and TypeScript implementation.
- Guidance on Supabase database integration and authentication.
- Debugging React, ESLint, and Next.js production build errors.
- Developing reusable symptom validation logic.
- Creating automated validation tests using Vitest.
- Preparing project documentation and API descriptions.

### Human Review and Verification

AI-generated suggestions were reviewed and tested during development.

The following verification activities were performed:

- Manual testing of symptom creation and retrieval.
- Testing input validation and error handling.
- Running automated validation tests.
- Running ESLint code quality checks.
- Running the Next.js production build.

AI tools were used to assist development, while implementation decisions and verification were carried out during the project workflow.

## 11. Future Improvements

Possible future enhancements include:

- Exporting symptom history as PDF.
- Adding date-range filters.
- Improving symptom analytics and reporting.
- Adding optional healthcare-provider sharing with appropriate authorization.
- Adding more comprehensive automated API integration tests.

## 12. Disclaimer

HealthTrack is an educational software project designed for symptom tracking and record management.

It does not provide medical diagnoses, treatment recommendations, or emergency medical services. Patients should consult qualified healthcare professionals for medical advice.

---

**Developed using Next.js, TypeScript, React, and Supabase.**

**GitHub Repository:** https://github.com/Siddarthasindol/healthtrack