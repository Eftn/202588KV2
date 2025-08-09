# Auto Sign-In Documentation

## Overview

The ClaimIQ application now includes an auto sign-in feature that automatically authenticates users with demo credentials when they access the application. This feature is designed to streamline the demo experience and reduce friction for users exploring the platform.

## How It Works

1. When the application loads, the `AuthContext` checks if auto sign-in is enabled (default: enabled)
2. If no existing valid session is found, the system automatically signs in using the demo credentials:
   - Email: `demo@claimiq.com`
   - Password: `demo123`
3. The authentication integrates with KokaviYAH'sGuard for security validation
4. Users are automatically redirected to the dashboard, bypassing the sign-in page

## Disabling Auto Sign-In

There are two ways to disable the auto sign-in feature:

### Method 1: Using Browser Console (Temporary)

Open your browser's developer console and run:

```javascript
localStorage.setItem('auto_signin_disabled', 'true');
```

Then refresh the page. This will disable auto sign-in until you clear the setting.

### Method 2: Re-enabling Auto Sign-In

To re-enable auto sign-in, run:

```javascript
localStorage.removeItem('auto_signin_disabled');
```

## Security Considerations

1. **Demo Environment Only**: Auto sign-in should only be used in demo/development environments
2. **KokaviYAH'sGuard Integration**: All auto sign-in attempts are validated through the KokaviYAH'sGuard authentication service
3. **Session Management**: Auto-created sessions follow the same security protocols as manual sign-ins
4. **Role-Based Access**: Auto sign-in respects role-based access controls defined in the application

## Technical Implementation

The auto sign-in feature is implemented in:

- `src/contexts/AuthContext.tsx`: Contains the auto sign-in logic in the `performAutoSignIn` function
- `src/components/RoleProtectedRoute.tsx`: Handles loading states during authentication
- `src/App.tsx`: Manages route protection and redirects

### Key Code Locations

1. **Auto Sign-In Logic**: [`AuthContext.tsx:performAutoSignIn()`](../src/contexts/AuthContext.tsx)
2. **Loading State Handler**: [`RoleProtectedRoute.tsx`](../src/components/RoleProtectedRoute.tsx)
3. **Route Protection**: [`App.tsx:AppRoutes`](../src/App.tsx)

## Troubleshooting

### Auto sign-in not working?

1. Check browser console for errors
2. Verify KokaviYAH'sGuard service is initialized
3. Clear browser cache and localStorage
4. Ensure demo credentials are correct

### Want to test manual sign-in?

1. Disable auto sign-in using Method 1 above
2. Sign out if already authenticated
3. Access the sign-in page normally

## Future Enhancements

- Configuration file for enabling/disabling auto sign-in
- Environment-based auto sign-in settings
- Multiple demo user profiles for auto sign-in
- Time-based auto sign-in expiration