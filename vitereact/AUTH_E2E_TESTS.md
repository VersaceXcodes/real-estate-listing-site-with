# Auth E2E Tests - Real API Integration

This directory contains end-to-end authentication tests that test the complete auth flow using the real backend API (no mocks).

## Test Coverage

The test suite (`src/__tests__/auth.e2e.test.tsx`) covers:

1. **User Registration Flow**
   - ✅ Successful registration with unique email
   - ✅ Validation errors (invalid email, password mismatch)

2. **User Login Flow**
   - ✅ Successful login with valid credentials
   - ✅ Error handling for invalid credentials

3. **Logout Flow**
   - ✅ Successful logout clearing all auth state

4. **Complete Auth Cycle**
   - ✅ Register → Logout → Login (full E2E flow)

## Prerequisites

1. **Backend Server Running**: The tests require the backend API to be running on `http://localhost:3000`
   ```bash
   cd backend
   npm run dev  # or your backend start command
   ```

2. **Database Seeded**: Ensure the database has been seeded with test users (from `backend/db.sql`)

## Running the Tests

### Run all tests
```bash
cd vitereact
npm test
```

### Run only auth E2E tests
```bash
npm test src/__tests__/auth.e2e.test.tsx
```

### Run with watch mode
```bash
npm test -- --watch
```

### Run with UI
```bash
npm test -- --ui
```

## Test Configuration

### Files Created/Modified

1. **`vitest.config.ts`** - Updated with path aliases for `@/` imports
2. **`src/test/setup.ts`** - Imports `@testing-library/jest-dom` for DOM assertions
3. **`.env.test`** - Test environment variables (VITE_API_BASE_URL)
4. **`src/__tests__/auth.e2e.test.tsx`** - The E2E test suite

### Key Features

- **No API Mocking**: Tests hit the real backend API
- **Unique Email Generation**: Uses `Date.now()` to generate unique emails for registration tests
- **Zustand Store Testing**: Validates authentication state directly in the store
- **Real User Credentials**: Uses seeded users from database for login tests
- **Flexible Selectors**: Uses regex patterns to match various label/button text variants

## Test Data

### Seeded Test Users (from db.sql)
- Email: `john.smith@example.com`
- Password: `password123`

### Dynamic Test Users
Registration tests create unique users with emails like:
- `testuser{timestamp}@example.com`
- `fullcycle{timestamp}@example.com`

## Architecture Details

### Store Structure (Zustand)
The tests validate the following auth state structure:
```typescript
authentication_state: {
  current_user: User | null;
  user_auth_token: string | null;
  authentication_status: {
    is_authenticated: boolean;
    is_loading: boolean;
    user_type: 'guest' | 'property_seeker' | 'agent' | 'admin';
  };
  error_message: string | null;
}
```

### API Endpoints Tested
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout (optional backend call)

## Troubleshooting

### Test Failures

**Backend not running**: Ensure backend is running on port 3000
```bash
# Check if backend is running
curl http://localhost:3000/api/health
```

**Database not seeded**: Run the seed script
```bash
cd backend
psql -U <user> -d <database> -f db.sql
```

**Timeout errors**: Increase timeout in test config (already set to 30s)

**Store state not updating**: Check backend responses match expected format

### Common Issues

1. **Email already exists**: Registration tests use timestamps to avoid collisions
2. **CORS errors**: Backend should have CORS enabled for test environment
3. **Token persistence**: Tests clear localStorage before each test

## CI/CD Integration

To run tests in CI:

```yaml
# Example GitHub Actions workflow
- name: Start Backend
  run: |
    cd backend
    npm install
    npm start &
    sleep 5  # Wait for server to start

- name: Run E2E Tests
  run: |
    cd vitereact
    npm install
    npm test
```

## Future Enhancements

- [ ] Add agent registration/login tests
- [ ] Add admin auth flow tests
- [ ] Add email verification flow tests
- [ ] Add password reset flow tests
- [ ] Add session persistence tests
- [ ] Add concurrent auth tests (multiple users)
