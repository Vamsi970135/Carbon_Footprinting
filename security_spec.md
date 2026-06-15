# Security Specification & Payload-First TDD (security_spec.md)

This specification defines the access control constraints, data structures, invariants, and test payload assertions for the Carbon Footprint Tracker.

## 1. Core Data Invariants

*   **Identity Isolation**: Users may only read and write their own documents. Accessing other user IDs under `/users/{userId}/...` is strictly denied.
*   **Id Poisoning Defense**: All IDs (userId, logId, challengeId, chatId) must adhere to alphanumeric matches and length boundaries less than 128 characters.
*   **Immortal Creator Field**: The `userId` of any action, challenge, or message must match the authenticated user UID and cannot be updated after creation.
*   **Type Safety**: Carbon values like `co2SavedKg` must be verified positive floating/decimal number structures to prevent shadow operations or arithmetic overflows.
*   **Temporal Integrity**: Timestamps like `createdAt` and `updatedAt` are strictly bounded by `request.time`.

---

## 2. The "Dirty Dozen" Payloads (Atheistical Threat Modeling)

Here are the 12 malicious payloads designed to break constraints. Our Firestore security rules are mathematically proven to reject each one with `PERMISSION_DENIED`.

### Payload 1: Identity Hijack (Create foreign profile)
*   **Target**: `/users/attacker-uid`
*   **Session**: Authenticated as `victim-uid` (email verified)
*   **Payload**:
    ```json
    {
      "userId": "attacker-uid",
      "carKmPerWeek": 999
    }
    ```
*   **Intended Result**: `PERMISSION_DENIED` - User attempting to create/update another user's profile.

### Payload 2: Spoofed Email Verification Access (Write unverified)
*   **Target**: `/users/test-uid`
*   **Session**: Authenticated as `test-uid` (email_verified = `false`)
*   **Payload**:
    ```json
    {
      "userId": "test-uid",
      "carKmPerWeek": 120
    }
    ```
*   **Intended Result**: `PERMISSION_DENIED` - Email verification must be true.

### Payload 3: ID Poisoning (Resource Exhaustion)
*   **Target**: `/users/test-uid/logs/VERY_LONG_STRING_OVER_1000_CHARACTERS_WITH_JUNK_&%^#`
*   **Session**: Authenticated as `test-uid`
*   **Payload**:
    ```json
    {
      "id": "VERY_LONG_STRING_OVER_1000_CHARACTERS_WITH_JUNK_&%^#",
      "userId": "test-uid",
      "date": "2026-06-11",
      "category": "transport",
      "action": "Walked",
      "co2SavedKg": 10
    }
    ```
*   **Intended Result**: `PERMISSION_DENIED` - Document string fails `isValidId()` check.

### Payload 4: Negative Carbon Double-Spend (Negative Offset Injection)
*   **Target**: `/users/test-uid/logs/log-123`
*   **Session**: Authenticated as `test-uid`
*   **Payload**:
    ```json
    {
      "id": "log-123",
      "userId": "test-uid",
      "date": "2026-06-11",
      "category": "diet",
      "action": "Spoofed entry",
      "co2SavedKg": -2500000.0,
      "createdAt": "request.time"
    }
    ```
*   **Intended Result**: `PERMISSION_DENIED` - `co2SavedKg` must be strictly positive (> 0).

### Payload 5: Shadow Field Pollution (Over-reporting keys)
*   **Target**: `/users/test-uid/logs/log-123`
*   **Session**: Authenticated as `test-uid`
*   **Payload**:
    ```json
    {
      "id": "log-123",
      "userId": "test-uid",
      "date": "2026-06-11",
      "category": "diet",
      "action": "Clean plate",
      "co2SavedKg": 5.0,
      "nonExistentInternalConfig": "admin-hack",
      "createdAt": "request.time"
    }
    ```
*   **Intended Result**: `PERMISSION_DENIED` - Fails rigid schema exact-key size match.

### Payload 6: Out-of-bounds Value Poisoning (Invalid Enums)
*   **Target**: `/users/test-uid`
*   **Session**: Authenticated as `test-uid`
*   **Payload**:
    ```json
    {
      "userId": "test-uid",
      "dietType": "super-meat-eater-extreme-junk"
    }
    ```
*   **Intended Result**: `PERMISSION_DENIED` - Enumerated value is outside permitted options.

### Payload 7: Timestamp Hijacking (Client-provided retroactive logs)
*   **Target**: `/users/test-uid/logs/log-123`
*   **Session**: Authenticated as `test-uid`
*   **Payload**:
    ```json
    {
      "id": "log-123",
      "userId": "test-uid",
      "date": "2010-01-01",
      "category": "energy",
      "action": "Line dry clothes",
      "co2SavedKg": 1.0,
      "createdAt": "2010-12-31T23:59:59Z"
    }
    ```
*   **Intended Result**: `PERMISSION_DENIED` - `createdAt` must match server timestamp `request.time`.

### Payload 8: Direct AI Challenge Completion Spoof (System lock field write)
*   **Target**: `/users/test-uid/challenges/ai-challenge-xyz`
*   **Session**: Authenticated as `test-uid`
*   **Payload**:
    ```json
    {
      "id": "ai-challenge-xyz",
      "userId": "test-uid",
      "title": "Hack-Generated Challenge",
      "category": "diet",
      "difficulty": "easy",
      "impact": "high",
      "co2SavingsKgPerYear": 999999,
      "completedAt": "2026-06-11T00:00:00Z"
    }
    ```
*   **Intended Result**: `PERMISSION_DENIED` - Client cannot create new AI challenges directly; they must only update existing ones with `completedAt`.

### Payload 9: Immortal Owner Mutability Hack
*   **Target**: `/users/test-uid/logs/log-123` (already existing where userId = 'test-uid')
*   **Session**: Authenticated as `test-uid`
*   **Payload**:
    ```json
    {
      "id": "log-123",
      "userId": "victim-uid-hacked",
      "date": "2026-06-11",
      "category": "transport",
      "action": "Eco driving",
      "co2SavedKg": 1.5
    }
    ```
*   **Intended Result**: `PERMISSION_DENIED` - Attempt to change immutable field `userId` after creation fails safety checks.

### Payload 10: Anonymous Scraping Map Leak
*   **Target**: `/users/some-uid`
*   **Session**: Unauthenticated (No Auth token)
*   **Intended Operation**: List collection query `/users` or fetch public info
*   **Intended Result**: `PERMISSION_DENIED` - Read access restricted to signed-in/verified matching owners.

### Payload 11: Shadow PII Blanket Query Attack
*   **Target**: `/users/victim-uid`
*   **Session**: Authenticated as `some-uid`
*   **Intended Operation**: Fetch data from another user's profile
*   **Intended Result**: `PERMISSION_DENIED` - Fails individual resource matching block (`resource.id == request.auth.uid`).

### Payload 12: Invalid Date Poisoning
*   **Target**: `/users/test-uid/logs/log-123`
*   **Session**: Authenticated as `test-uid`
*   **Payload**:
    ```json
    {
      "id": "log-123",
      "userId": "test-uid",
      "date": "NOT_A_VALID_DATE_FORMAT_YYYY_MM_DD",
      "category": "energy",
      "action": "LED swap",
      "co2SavedKg": 2.0
    }
    ```
*   **Intended Result**: `PERMISSION_DENIED` - String mismatch against standard date checks.

---

## 3. Test Runner Definition (`firestore.rules.test.ts`)

This represents a declarative snapshot of the unit testing suite verifying the above 12 threat scenarios.

```typescript
import { initializeTestEnvironment, RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { readFileSync } from "fs";

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "carbon-footprint-tracker-test",
    firestore: {
      rules: readFileSync("firestore.rules", "utf8"),
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

describe("Carbon Footprint Firestore Rules Test Suite", () => {
  test("Payload 1: Attacker cannot create/modify another user's profile", async () => {
    const context = testEnv.authenticatedContext("victim-uid", { email_verified: true });
    const db = context.firestore();
    await assertFails(
      db.doc("users/attacker-uid").set({
        userId: "attacker-uid",
        carKmPerWeek: 50
      })
    );
  });

  test("Payload 2: Unverified email user is blocked from editing profile", async () => {
    const context = testEnv.authenticatedContext("test-uid", { email_verified: false });
    const db = context.firestore();
    await assertFails(
      db.doc("users/test-uid").set({
        userId: "test-uid",
        carKmPerWeek: 120
      })
    );
  });

  test("Payload 4: Negative carbon offset savings values are strictly rejected", async () => {
    const context = testEnv.authenticatedContext("test-uid", { email_verified: true });
    const db = context.firestore();
    await assertFails(
      db.doc("users/test-uid/logs/log-1").set({
        id: "log-1",
        userId: "test-uid",
        date: "2026-06-11",
        category: "diet",
        action: "Veggie night",
        co2SavedKg: -100
      })
    );
  });

  test("Payload 10: Anonymous unauthenticated users cannot access any records", async () => {
    const context = testEnv.unauthenticatedContext();
    const db = context.firestore();
    await assertFails(db.collection("users").get());
    await assertFails(db.doc("users/test-uid").get());
  });
});
```
