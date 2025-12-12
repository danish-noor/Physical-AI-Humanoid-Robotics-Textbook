# Data Model: Frontend Integration Feature

## Entities

### User Session
**Description**: Represents the authenticated user state and session information in the frontend
- **userId**: String (unique identifier from authentication provider)
- **email**: String (user's email address)
- **name**: String (display name)
- **accessToken**: String (OAuth access token, stored securely)
- **refreshToken**: String (OAuth refresh token, stored securely)
- **expiresAt**: DateTime (timestamp when access token expires)
- **provider**: String (authentication provider - Google, Microsoft, etc.)

**Validation rules**:
- userId must be present when authenticated
- accessToken must be valid JWT
- expiresAt must be in the future

**State management**: Stored in secure HTTP-only cookies and memory cache

### Textbook Generation Request
**Description**: Represents a textbook generation operation initiated through the frontend
- **id**: String (unique identifier for the request)
- **title**: String (title of the textbook)
- **description**: String (optional description)
- **sourceContentIds**: Array of String (IDs of uploaded source content)
- **parameters**: Object (generation parameters)
  - **targetAudience**: String (elementary, high_school, university, professional)
  - **difficultyLevel**: Integer (1-5 scale)
  - **subjectFocus**: String (optional subject area)
  - **estimatedLength**: Integer (estimated number of pages)
  - **formattingPreferences**: Object (user preferences for styling/layout)
  - **aiModelPreferences**: Object (specific AI model settings)
- **status**: String (draft, generating, completed, failed)
- **createdAt**: DateTime (when the request was created)
- **updatedAt**: DateTime (when the request was last updated)
- **progress**: Object (progress tracking)
  - **percentage**: Integer (0-100)
  - **currentStep**: String (current generation step)
  - **estimatedCompletion**: DateTime (estimated completion time)

**Validation rules**:
- title must not be empty
- sourceContentIds must contain at least one valid ID
- difficultyLevel must be between 1 and 5
- status must be one of the allowed values

**State management**: Stored in application state during active session, persisted via backend API

### File Upload
**Description**: Represents a file being uploaded for textbook generation
- **id**: String (unique identifier for the upload)
- **filename**: String (original filename)
- **contentType**: String (MIME type of the file)
- **size**: Integer (file size in bytes)
- **uploadProgress**: Integer (0-100 percentage)
- **status**: String (pending, uploading, uploaded, failed)
- **uploadUrl**: String (URL for the uploaded content)
- **createdAt**: DateTime (when the upload was initiated)

**Validation rules**:
- filename must not be empty
- size must be within allowed limits
- status must be one of the allowed values

**State management**: Stored in application state during active session

### Export Request
**Description**: Represents a request to export a generated textbook in a specific format
- **id**: String (unique identifier for the export request)
- **textbookId**: String (ID of the textbook to export)
- **format**: String (pdf, html, epub)
- **status**: String (pending, processing, completed, failed)
- **downloadUrl**: String (URL to download the exported file)
- **createdAt**: DateTime (when the request was created)
- **expiresAt**: DateTime (when the download link expires)

**Validation rules**:
- textbookId must reference a valid textbook
- format must be one of the allowed formats
- status must be one of the allowed values

**State management**: Stored in application state during active session, persisted via backend API

## State Transitions

### Textbook Generation Request Status Transitions
- **draft** → **generating**: When user submits the generation request
- **generating** → **completed**: When generation completes successfully
- **generating** → **failed**: When generation encounters an error
- **completed** → **generating**: When user requests regeneration

### File Upload Status Transitions
- **pending** → **uploading**: When upload begins
- **uploading** → **uploaded**: When upload completes successfully
- **uploading** → **failed**: When upload encounters an error

### Export Request Status Transitions
- **pending** → **processing**: When export begins
- **processing** → **completed**: When export completes successfully
- **processing** → **failed**: When export encounters an error

## Frontend State Structure

### Application State Model
```
{
  currentUser: UserSession | null,
  textbookRequests: {
    [id: string]: TextbookGenerationRequest,
  },
  activeRequestId: string | null,
  uploads: {
    [id: string]: FileUpload,
  },
  exportRequests: {
    [id: string]: ExportRequest,
  },
  ui: {
    loading: boolean,
    error: string | null,
    notifications: Array<Notification>,
  }
}
```

## Validation Rules Summary

### Form Validation
- Textbook title: Required, max 255 characters
- Source content: At least one file required
- Difficulty level: Integer between 1-5
- Target audience: Must be one of the predefined options
- File size: Must be within allowed limits (e.g., 10MB)
- File type: Must be one of the supported formats (PDF, DOCX, TXT, HTML)

### Business Logic Validation
- Users can only access their own textbook requests
- Generation requests must have valid source content
- Export requests can only be made for completed textbooks
- Authentication tokens must be valid and not expired