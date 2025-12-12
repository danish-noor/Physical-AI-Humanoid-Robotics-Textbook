# Quickstart: Frontend Integration Feature

## Overview
This guide provides instructions for setting up and using the Docusaurus-based frontend for the textbook generation feature. The frontend provides a responsive web interface that connects to backend services for textbook creation, customization, and export.

## Prerequisites
- Node.js 18+ installed
- Access to the textbook generation backend API
- OAuth 2.0 credentials for social login providers (Google, Microsoft, etc.)
- Basic understanding of Docusaurus and React

## Setup Instructions

### 1. Clone and Install Dependencies
```bash
# Navigate to the website directory
cd website

# Install dependencies
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the website directory with the following variables:
```env
# Backend API URL
REACT_APP_API_BASE_URL=https://your-backend-url.com/api/textbook-generation

# OAuth Configuration
REACT_APP_OAUTH_CLIENT_ID=your_oauth_client_id
REACT_APP_OAUTH_REDIRECT_URI=https://your-frontend-url.com/auth/callback
REACT_APP_OAUTH_AUTHORITY=https://your-auth-authority.com
```

### 3. Configure Docusaurus
Update the `docusaurus.config.js` file with your site configuration:
- Site title and description
- Navigation items
- Footer configuration
- Custom styling

### 4. Run the Development Server
```bash
npm start
```
The application will be available at `http://localhost:3000`

## Using the Textbook Generation Interface

### 1. Authentication
- Click "Sign In" to authenticate via OAuth 2.0
- Select your preferred social login provider (Google, Microsoft, etc.)
- After successful authentication, you'll be redirected to the main interface

### 2. Creating a New Textbook
- Navigate to the "Textbook Generator" page
- Fill in the textbook title and description
- Upload source content files (PDF, DOCX, TXT, HTML)
- Specify generation parameters:
  - Target audience (elementary, high school, university, professional)
  - Difficulty level (1-5 scale)
  - Subject focus (optional)
  - Estimated length (optional)

### 3. Monitoring Progress
- After submitting, track the generation progress on the progress page
- View current step and estimated completion time
- Receive notifications when generation completes

### 4. Exporting Textbooks
- Once generation is complete, access the export functionality
- Choose your preferred format (PDF, HTML, EPUB)
- Download the textbook directly from the interface

## Development Guidelines

### Component Structure
- Place reusable components in `src/components/`
- Organize page-specific components in subdirectories
- Follow Docusaurus conventions for component structure
- Use React hooks for state management

### API Integration
- Use the services in `src/services/api.js` for all API calls
- Implement proper error handling and loading states
- Follow the API contract specifications in `/contracts/`

### Styling
- Use Docusaurus' built-in styling system
- Add custom styles in `src/styles/custom.css`
- Follow minimalist design principles from the project constitution
- Ensure responsive design for mobile and desktop

## Next Steps
- Customize the Docusaurus theme to match your branding
- Add additional educational features to the interface
- Implement analytics to track user engagement
- Deploy to your preferred hosting platform (Vercel recommended per constitution)