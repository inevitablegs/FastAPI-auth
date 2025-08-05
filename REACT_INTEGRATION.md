# FastAPI + React Authentication Integration

This project integrates a React frontend with the existing FastAPI authentication backend.

## Project Structure

```
fastapi_auth/
├── backend (FastAPI)
│   ├── main.py              # FastAPI app with CORS enabled
│   ├── auth.py              # Authentication utilities
│   ├── auth_google.py       # Google OAuth authentication
│   ├── routes/
│   │   └── user.py          # User registration/login routes
│   ├── models.py            # Pydantic models
│   ├── database.py          # Database configuration
│   └── templates/           # Original HTML templates (optional)
└── frontend (React)
    ├── src/
    │   ├── components/
    │   │   ├── Login.tsx     # Login/Register form with Google auth
    │   │   ├── Dashboard.tsx # Protected dashboard
    │   │   └── GoogleLogin.tsx # Google Sign-In component
    │   ├── contexts/
    │   │   └── AuthContext.tsx # Authentication state management
    │   ├── services/
    │   │   └── api.ts        # API service layer
    │   └── App.tsx           # Main app with routing
    └── .env                  # Environment variables
```

## Setup Instructions

### 1. Backend Setup (FastAPI)

The backend has been updated with CORS middleware to allow requests from the React frontend.

Install Python dependencies:
```bash
pip install fastapi[standard] pydantic[email] python-jose[cryptography] passlib[bcrypt] python-multipart pymongo python-dotenv
```

Start the FastAPI server:
```bash
cd fastapi_auth
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend Setup (React)

Navigate to the frontend directory and install dependencies:
```bash
cd frontend
npm install
```

Update the `.env` file with your Google Client ID:
```env
REACT_APP_GOOGLE_CLIENT_ID=your-actual-google-client-id
REACT_APP_API_BASE_URL=http://localhost:8000
```

Start the React development server:
```bash
npm start
```

The React app will be available at `http://localhost:3000`

## Features

### Authentication
- **Traditional Login/Register**: Email and password authentication
- **Google OAuth**: One-click Google sign-in
- **JWT Tokens**: Secure token-based authentication
- **Protected Routes**: Route guards for authenticated users
- **Persistent Sessions**: Token storage in localStorage

### Components
- **Login Component**: Handles both registration and login with form validation
- **Dashboard Component**: Protected area showing user profile
- **Google Login Component**: Integrated Google Sign-In button
- **Auth Context**: Global authentication state management

### API Integration
- **Axios Service**: Centralized API calls with automatic token attachment
- **Error Handling**: Proper error display for failed requests
- **CORS Configuration**: Backend configured to accept frontend requests

## API Endpoints

The React frontend communicates with these FastAPI endpoints:

- `POST /register` - User registration
- `POST /login` - User login
- `POST /auth/google` - Google OAuth authentication
- `GET /profile` - Get user profile (protected)

## Security Features

- **CORS Protection**: Only allows requests from the React frontend
- **JWT Authentication**: Secure token-based authentication
- **Route Protection**: Prevents access to protected routes without authentication
- **Token Expiration**: Automatic token validation and expiration handling

## Development Workflow

1. **Start Backend**: Run FastAPI server on port 8000
2. **Start Frontend**: Run React dev server on port 3000
3. **Development**: Both servers support hot reload for rapid development
4. **Testing**: Test authentication flows using both traditional and Google auth

## Deployment Considerations

### Production Build
```bash
cd frontend
npm run build
```

### Environment Variables
- Set up production environment variables for both frontend and backend
- Configure proper CORS origins for production
- Set up secure JWT secret keys
- Configure Google OAuth for production domains

### Hosting Options
- **Frontend**: Netlify, Vercel, or serve static files from FastAPI
- **Backend**: Railway, Heroku, or any cloud provider supporting Python
- **Database**: MongoDB Atlas or other cloud database services

## Next Steps

1. **Add Error Boundaries**: Implement React error boundaries for better error handling
2. **Add Loading States**: Enhance UX with better loading indicators
3. **Add Form Validation**: Implement client-side form validation
4. **Add Tests**: Unit and integration tests for both frontend and backend
5. **Add More Features**: User profile editing, password reset, etc.
6. **Optimize Performance**: Code splitting, lazy loading, caching strategies
