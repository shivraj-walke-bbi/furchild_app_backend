# Furchild App Backend — Node.js BFF

A Backend-for-Frontend (BFF) API that powers the Furchild pet food subscription app. Built with **Express**, **TypeScript (strict mode)**, and **Zod** validation.

---

## What is a BFF?

A BFF (Backend-for-Frontend) is a lightweight server that sits between the mobile app and any backend services. It handles business logic, data transformation, and validation so the Flutter app stays thin. In this project, the BFF computes personalized meal plans using veterinary nutrition formulas.

---

## Tech Stack

| Category           | Technology                     |
|--------------------|--------------------------------|
| Runtime            | Node.js 20+                    |
| Language           | TypeScript (strict mode)       |
| Framework          | Express 4.x                    |
| Validation         | Zod                            |
| Logging            | Pino + pino-http + pino-pretty |
| ID Generation      | uuid (v4)                      |
| Testing            | Jest + ts-jest                  |
| Dev Server         | tsx (TypeScript Execute)        |
| Containerization   | Docker (optional)              |

---

## Architecture

The project follows a **layered architecture** with clear separation of concerns. Business logic never touches HTTP, and route handlers never contain calculations.

```
┌─────────────────────────────────────────────┐
│              ROUTES (HTTP Layer)             │
│  Thin handlers: validate → call service →   │
│  return response. No business logic here.   │
│      depends on ↓                           │
├─────────────────────────────────────────────┤
│           DOMAIN (Business Logic)           │
│  Recommendation engine, types, validation.  │
│  Pure functions — ZERO Express imports.     │
│  Fully unit-testable in isolation.          │
├─────────────────────────────────────────────┤
│              DATA (Persistence)             │
│  In-memory Map store. Swap with a real DB   │
│  without touching routes or domain.         │
├─────────────────────────────────────────────┤
│           MIDDLEWARE (Cross-cutting)         │
│  Error handling, request logging, CORS.     │
└─────────────────────────────────────────────┘
```

---

## Folder Structure

```
furchild_app_backend/
├── package.json                                # Dependencies + scripts
├── package-lock.json                           # Dependency lock file
├── tsconfig.json                               # TypeScript compiler config (strict mode)
├── jest.config.ts                              # Jest test runner config
├── Dockerfile                                  # (Optional) Docker container setup
│
├── src/
│   ├── index.ts                                # SERVER ENTRY POINT
│   │                                           #   Creates Express app
│   │                                           #   Registers middleware (CORS, JSON parser, logger)
│   │                                           #   Mounts routes under /api
│   │                                           #   Registers error handler
│   │                                           #   Starts listening on port 3000
│   │
│   ├── domain/                                 # BUSINESS LOGIC (pure — no Express)
│   │   ├── types.ts                            #   TypeScript interfaces:
│   │   │                                       #     PetProfile, Product, MealRecommendation
│   │   │                                       #     Species, ActivityLevel, Allergy
│   │   │
│   │   ├── validation.ts                       #   Zod schemas:
│   │   │                                       #     createPetSchema — validates POST /api/pets body
│   │   │                                       #     petIdSchema — validates :id URL param is UUID
│   │   │
│   │   ├── recommendation.service.ts           #   CORE RECOMMENDATION ENGINE:
│   │   │                                       #     calculateRER(weightKg)
│   │   │                                       #     calculateDailyKcal(pet)
│   │   │                                       #     filterProteins(allergies)
│   │   │                                       #     selectProducts(species, proteins, grainAllergy)
│   │   │                                       #     generateRecommendation(pet) ← main entry
│   │   │
│   │   ├── recommendation.service.test.ts      #   10+ unit tests for the engine
│   │   │
│   │   └── fixtures/
│   │       └── products.ts                     #   Hardcoded product catalog (8 products)
│   │
│   ├── data/
│   │   └── pet.store.ts                        #   In-memory store (Map<string, PetProfile>)
│   │                                           #     save(), findById(), findAll(), clear()
│   │
│   ├── routes/
│   │   └── pet.routes.ts                       #   3 route handlers:
│   │                                           #     POST /api/pets
│   │                                           #     GET  /api/pets/:id
│   │                                           #     GET  /api/pets/:id/recommendation
│   │
│   └── middleware/
│       └── errorHandler.ts                     #   AppError class + global error handler:
│                                               #     ZodError → 400 VALIDATION_ERROR
│                                               #     AppError → custom status + code
│                                               #     Unknown → 500 INTERNAL_ERROR
│
└── dist/                                       # Compiled JS (auto-generated by npm run build)
```

---

## Prerequisites

- **Node.js 20+** installed ([download](https://nodejs.org/))
- **npm** (comes with Node.js)

Check your versions:
```bash
node --version   # Should be v20.x or higher
npm --version    # Should be 9.x or higher
```

---

## Setup & Run

### 1. Install dependencies

```bash
cd furchild_app_backend
npm install
```

### 2. Start the dev server

```bash
npm run dev
```

You should see:
```
🚀 Furchild BFF running on http://localhost:3000
```

The server auto-reloads when you save any file.

### 3. Verify it's working

Open a new terminal:

```bash
# Health check
curl http://localhost:3000/health
# → {"status":"ok","timestamp":"2026-03-26T..."}
```

---

## All Available Commands

| Command           | What it does                                         |
|-------------------|------------------------------------------------------|
| `npm install`     | Installs all dependencies into `node_modules/`       |
| `npm run dev`     | Starts server with auto-reload (development)         |
| `npm test`        | Runs all unit tests                                  |
| `npm run build`   | Compiles TypeScript → JavaScript into `dist/`        |
| `npm start`       | Runs the compiled production build from `dist/`      |

---

## API Reference

### Health Check

```
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-03-26T17:00:00.000Z"
}
```

---

### Create Pet Profile

```
POST /api/pets
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Bruno",
  "species": "dog",
  "breed": "Labrador Retriever",
  "ageYears": 3,
  "ageMonths": 2,
  "weightKg": 28.5,
  "activityLevel": "high",
  "allergies": ["chicken", "grain"]
}
```

**Field Validation:**

| Field          | Type       | Rules                                             |
|----------------|------------|---------------------------------------------------|
| `name`         | string     | Required, 1–50 characters                         |
| `species`      | string     | Required, must be `"dog"` or `"cat"`              |
| `breed`        | string     | Required, non-empty                               |
| `ageYears`     | integer    | Required, 0–25                                    |
| `ageMonths`    | integer    | Required, 0–11                                    |
| `weightKg`     | number     | Required, positive, max 100                       |
| `activityLevel`| string     | Required, must be `"low"`, `"moderate"`, or `"high"` |
| `allergies`    | string[]   | Required, at least 1 item from: `chicken`, `beef`, `fish`, `grain`, `dairy`, `none` |

**Success Response (201 Created):**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "name": "Bruno",
  "species": "dog",
  "breed": "Labrador Retriever",
  "ageYears": 3,
  "ageMonths": 2,
  "weightKg": 28.5,
  "activityLevel": "high",
  "allergies": ["chicken", "grain"],
  "createdAt": "2026-03-26T17:00:00.000Z"
}
```

**Error Response (400 Validation Error):**
```json
{
  "error": "name: Pet name is required; weightKg: Weight must be positive",
  "code": "VALIDATION_ERROR"
}
```

---

### Get Pet Profile

```
GET /api/pets/:id
```

**Success Response (200):**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "name": "Bruno",
  "species": "dog",
  "breed": "Labrador Retriever",
  "ageYears": 3,
  "ageMonths": 2,
  "weightKg": 28.5,
  "activityLevel": "high",
  "allergies": ["chicken", "grain"],
  "createdAt": "2026-03-26T17:00:00.000Z"
}
```

**Error Response (404):**
```json
{
  "error": "Pet with id 'xyz' not found",
  "code": "PET_NOT_FOUND"
}
```

---

### Get Meal Recommendation

```
GET /api/pets/:id/recommendation
```

**Success Response (200):**
```json
{
  "petId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "planName": "Active Adult — Lamb Plan",
  "dailyKcal": 1746,
  "dailyPortionGrams": 1746,
  "recommendedProteins": ["lamb", "turkey", "venison", "duck"],
  "products": [
    {
      "id": "prod_01",
      "name": "Furchild Lamb & Rice Raw Meal",
      "description": "Air-dried raw meal with New Zealand lamb, brown rice, and superfoods.",
      "priceAed": 149.00,
      "imageUrl": "https://placehold.co/400x400?text=Lamb+%26+Rice"
    },
    {
      "id": "prod_02",
      "name": "Furchild Turkey & Sweet Potato Blend",
      "description": "Grain-free turkey recipe with sweet potato and cranberries for sensitive stomachs.",
      "priceAed": 139.00,
      "imageUrl": "https://placehold.co/400x400?text=Turkey+Blend"
    },
    {
      "id": "prod_03",
      "name": "Furchild Venison & Pumpkin Raw Feast",
      "description": "Premium venison with pumpkin and flaxseed. Novel protein ideal for allergic pets.",
      "priceAed": 179.00,
      "imageUrl": "https://placehold.co/400x400?text=Venison+Feast"
    }
  ]
}
```

---

## Recommendation Engine — How It Works

The engine lives in `src/domain/recommendation.service.ts` and follows veterinary nutrition standards.

### Step 1 — Calculate Resting Energy Requirement (RER)

```
RER = 70 × weightKg^0.75
```

Example: A 28.5 kg dog → `70 × 28.5^0.75` ≈ **873 kcal**

### Step 2 — Apply Activity/Life-Stage Multiplier

The RER is multiplied by the **higher** of the activity factor or life-stage factor:

**Activity Factors:**

| Activity Level | Dog  | Cat  |
|----------------|------|------|
| Low            | 1.2× | 1.0× |
| Moderate       | 1.6× | 1.2× |
| High           | 2.0× | 1.4× |

**Life-Stage Factors:**

| Stage       | Dog  | Cat  |
|-------------|------|------|
| Puppy/Kitten| 2.0× | 2.5× |
| Young Adult | 1.6× | 1.2× |
| Adult       | 1.4× | 1.2× |
| Senior      | 1.0× | 1.0× |

Example: 28.5 kg dog, high activity, 3 years old → `873 × max(2.0, 1.4)` = **1746 kcal/day**

### Step 3 — Filter Safe Proteins

Maps allergies to protein conflicts:

| Allergy   | Excludes Protein |
|-----------|------------------|
| `chicken` | chicken          |
| `beef`    | beef             |
| `fish`    | fish             |
| `grain`   | (affects product selection, not proteins) |
| `dairy`   | (affects product selection, not proteins) |
| `none`    | nothing excluded  |

Proteins with **no** allergy conflicts: `lamb`, `turkey`, `venison`, `duck`

### Step 4 — Select Matching Products

Filters the 8-product catalog by:
1. Species match (dog/cat)
2. Contains at least one safe protein
3. Grain-safe if pet has grain allergy

Returns up to 3 best matches.

### Step 5 — Build Plan Name

Combines activity label + life stage + top protein:
```
"Active Adult — Lamb Plan"
"Gentle Senior — Turkey Plan"
"Balanced Kitten — Duck Plan"
```

---

## Error Handling

All errors follow a consistent JSON format:

```json
{
  "error": "Human-readable message",
  "code": "MACHINE_READABLE_CODE"
}
```

| HTTP Status | Code               | When                                        |
|-------------|--------------------|---------------------------------------------|
| 400         | `VALIDATION_ERROR` | Request body or params fail Zod validation  |
| 404         | `PET_NOT_FOUND`    | Pet ID doesn't exist in store               |
| 500         | `INTERNAL_ERROR`   | Unexpected server error                     |

---

## Testing

```bash
npm test
```

### Test Coverage

All tests live in `src/domain/recommendation.service.test.ts` — testing the **business logic** in isolation (no HTTP involved).

| Test Suite             | Tests | What it verifies                                                      |
|------------------------|-------|-----------------------------------------------------------------------|
| `calculateRER`         | 2     | RER formula produces correct kcal for 28.5 kg dog and 4 kg cat       |
| `calculateDailyKcal`   | 3     | High activity > low activity; puppy > senior; medium dog in sane range|
| `filterProteins`       | 3     | "none" returns all; single allergy excludes one; multiple exclude many|
| `selectProducts`       | 2     | Filters by species; excludes products with unsafe proteins            |
| `generateRecommendation`| 3    | Returns complete object; excludes allergenic proteins; dog ≠ cat kcal |

**Total: 13 test cases**

Example output:
```
 PASS  src/domain/recommendation.service.test.ts
  calculateRER
    ✓ computes RER correctly for a 28.5 kg dog
    ✓ computes RER correctly for a 4 kg cat
  calculateDailyKcal
    ✓ returns higher kcal for high-activity dogs than low-activity
    ✓ returns higher kcal for puppies than seniors
    ✓ returns a reasonable caloric range for a medium adult dog
  filterProteins
    ✓ returns all proteins when allergies is ["none"]
    ✓ excludes chicken when pet is allergic to chicken
    ✓ excludes multiple proteins for multiple allergies
  selectProducts
    ✓ filters products by species
    ✓ excludes products with unsafe proteins
  generateRecommendation
    ✓ returns a complete recommendation object
    ✓ excludes allergenic proteins from recommendation
    ✓ generates different plans for dogs vs cats

Test Suites: 1 passed, 1 total
Tests:       13 passed, 13 total
```

---

## Testing with cURL

### Create a pet and get recommendation:

```bash
# Step 1: Create a pet
curl -X POST http://localhost:3000/api/pets \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bruno",
    "species": "dog",
    "breed": "Labrador Retriever",
    "ageYears": 3,
    "ageMonths": 2,
    "weightKg": 28.5,
    "activityLevel": "high",
    "allergies": ["chicken", "grain"]
  }'

# Step 2: Copy the "id" from the response, then:
curl http://localhost:3000/api/pets/PASTE_ID_HERE/recommendation
```

### Test validation errors:

```bash
# Missing required fields
curl -X POST http://localhost:3000/api/pets \
  -H "Content-Type: application/json" \
  -d '{"name": ""}'
# → 400: VALIDATION_ERROR

# Invalid pet ID
curl http://localhost:3000/api/pets/not-a-uuid/recommendation
# → 400: VALIDATION_ERROR

# Pet not found
curl http://localhost:3000/api/pets/00000000-0000-0000-0000-000000000000/recommendation
# → 404: PET_NOT_FOUND
```

---

## Docker (Optional)

You do **not** need Docker to run this project. But if you want to:

```bash
# From the project root (where docker-compose.yml is)
docker compose up --build
```

This builds the TypeScript, creates a production image, and starts the server on port 3000.

---

## Data Storage

Data is stored **in-memory** using a JavaScript `Map`. This means:
- Data is lost when the server restarts
- No database setup required
- Perfect for this assignment scope

In production, you'd replace `src/data/pet.store.ts` with a real database (MongoDB, PostgreSQL, etc.) without touching any other file — that's the benefit of the layered architecture.

---

## Trade-offs & Decisions

1. **Express over Fastify** — Express has a larger ecosystem and is more beginner-friendly. Fastify would offer better performance but adds complexity.

2. **Zod over Joi** — Zod provides TypeScript type inference from schemas (`z.infer<typeof schema>`), reducing duplication between validation and types.

3. **In-memory store over SQLite** — No database setup needed. The store interface (`save`, `findById`) is simple enough to swap with any database later.

4. **Pino over Morgan** — Pino outputs structured JSON logs (better for production) and pino-pretty makes them readable in development.

5. **Separate service layer** — `recommendation.service.ts` has zero Express imports. It's a pure function: input a `PetProfile`, output a `MealRecommendation`. This makes it trivially testable and reusable.

6. **Raw food as default portion basis** — Daily portion is calculated at ~1 kcal/g (raw food), which gives realistic gram amounts. Dry food (~4 kcal/g) would give smaller portions. The product catalog includes both types.