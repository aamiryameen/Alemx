# Privacy Settings API Integration

This directory contains the professional API integration for privacy settings in the AlemX mobile app.

## 📁 Files Overview

- **`update-privacy-settings.ts`** - Core API service functions
- **`use-privacy-settings.ts`** - React Query hooks for state management
- **`README.md`** - This documentation file

## 🚀 Quick Start

### 1. Import the hooks in your component

```typescript
import { usePrivacySettings, useUpdateSinglePrivacySetting } from 'services/privacy/use-privacy-settings'
```

### 2. Use the hooks in your component

```typescript
const MyComponent = () => {
  // Fetch privacy settings
  const { data: privacyData, isLoading, error } = usePrivacySettings()
  
  // Update single setting
  const { updateSetting, isLoading: isUpdating } = useUpdateSinglePrivacySetting()
  
  // Update a setting
  const handleUpdateSetting = (field: string, value: string) => {
    updateSetting(field, value)
  }
  
  return (
    // Your component JSX
  )
}
```

## 🔧 API Endpoints

### GET `/user/profile`

Fetches current user profile including privacy settings.

**Response:**
```typescript
{
  success: boolean
  data: User // Includes privacy settings as boolean fields
  message?: string
}
```

### PATCH `/user/update_private_profile`

Toggles private profile setting.

### PATCH `/user/show_my_stars`

Toggles show my stars setting.

### PATCH `/user/show_when_i_type`

Toggles show when I type setting.

### PATCH `/user/show_balance`

Toggles show balance setting.

### PATCH `/user/show_last_mounth_profit`

Toggles show last month profit setting.

### PATCH `/user/show_total_earned`

Toggles show total earned setting.

### PATCH `/user/show_online_and_all_see_when`

Toggles show online setting.

### PATCH `/user/no_show_online_and_no_one_see_when`

Toggles show no one sees when you were last online setting.

## 🎯 Features

### ✅ Optimistic Updates
- UI updates immediately when user makes changes
- Automatically rolls back if API call fails
- Provides smooth user experience

### ✅ Error Handling
- Comprehensive error handling with user-friendly messages
- Automatic retry logic for failed requests
- Toast notifications for success/error states

### ✅ Loading States
- Loading indicators during API calls
- Skeleton loading for initial data fetch
- Disabled states during updates

### ✅ Type Safety
- Full TypeScript support
- Proper type definitions for all API responses
- Compile-time error checking

### ✅ Caching
- React Query caching for optimal performance
- Automatic cache invalidation
- Background refetching

## 🔄 Value Mapping

The service includes utility functions to map between UI values and API values:

```typescript
import { mapUIToAPIValue, mapAPIToUIValue } from 'services/privacy/update-privacy-settings'

// UI to API mapping
const apiValue = mapUIToAPIValue('Only Selected friends') // Returns 'Selected friends'
const apiValue2 = mapUIToAPIValue('Nobody') // Returns 'Nobody'

// API to UI mapping  
const uiValue = mapAPIToUIValue('Selected friends') // Returns 'Only Selected friends'
const uiValue2 = mapAPIToUIValue('Nobody') // Returns 'Nobody'
```

### Available Privacy Options:
- **Everyone** - Visible to all users
- **Only followers** - Visible only to followers
- **Only Selected friends** - Visible only to selected friends
- **Nobody** - Not visible to anyone

## 📱 Usage Examples

### Example 1: Update Profile Visibility

```typescript
const { updateSetting } = useUpdateSinglePrivacySetting()

const handleProfileVisibilityChange = (newValue: string) => {
  updateSetting('profile_visibility', newValue)
}
```

### Example 2: Update Multiple Settings

```typescript
const { updateSetting } = useUpdateSinglePrivacySetting()

const handleBulkUpdate = () => {
  updateSetting('profile_visibility', 'Followers')
  updateSetting('online_status', 'Only me')
  updateSetting('last_seen', 'Followers')
}
```

### Example 3: Handle Loading States

```typescript
const { data, isLoading, error } = usePrivacySettings()
const { updateSetting, isLoading: isUpdating } = useUpdateSinglePrivacySetting()

if (isLoading) {
  return <LoadingSpinner />
}

if (error) {
  return <ErrorMessage />
}

return (
  <View>
    {isUpdating && <UpdateIndicator />}
    {/* Your privacy settings UI */}
  </View>
)
```

## 🛠️ Integration with Existing Screens

The privacy settings screen (`my-privacy-settings/index.tsx`) is already integrated with this API service. It includes:

- ✅ Automatic data fetching on component mount
- ✅ Real-time updates when settings change
- ✅ Loading states and error handling
- ✅ Optimistic updates for smooth UX
- ✅ Proper value mapping between UI and API

## 🔒 Security Considerations

- All API calls include proper authentication headers
- Sensitive data is handled securely
- Error messages don't expose sensitive information
- Input validation on both client and server side

## 🚨 Error Handling

The service handles various error scenarios:

- **Network errors**: Automatic retry with exponential backoff
- **Authentication errors**: Redirect to login screen
- **Validation errors**: Display user-friendly error messages
- **Server errors**: Fallback to cached data when available

## 📊 Performance Optimizations

- **Query caching**: Reduces unnecessary API calls
- **Optimistic updates**: Immediate UI feedback
- **Background refetching**: Keeps data fresh
- **Debounced updates**: Prevents excessive API calls
- **Selective updates**: Only updates changed fields

## 🧪 Testing

The service is designed to be easily testable:

```typescript
// Mock the API service for testing
jest.mock('services/privacy/update-privacy-settings', () => ({
  updatePrivacySettings: jest.fn(),
  getPrivacySettings: jest.fn(),
}))
```

## 📈 Monitoring

The service includes comprehensive logging for debugging and monitoring:

- API request/response logging
- Error tracking
- Performance metrics
- User interaction analytics

---

**Note**: This integration follows AlemX's professional coding standards and best practices for React Native development.
