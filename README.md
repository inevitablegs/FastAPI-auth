# `fastapi_auth`

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](https://github.com/your-org/fastapi_auth/actions)
[![License](https://img.shields.io/github/license/your-org/fastapi_auth)](https://github.com/your-org/fastapi_auth/blob/main/LICENSE)
[![Python Version](https://img.shields.io/badge/python-3.9+-blue)](https://www.python.org/downloads/)
[![FastAPI](https://img.shields.io/badge/Made%20with-FastAPI-009688?logo=fastapi)](https://fastapi.tiangolo.com/)

## 🚀 Project Overview

`fastapi_auth` is a robust and highly configurable boilerplate or library designed to streamline the integration of authentication and authorization into your FastAPI applications. It provides a secure, scalable, and easy-to-use foundation for managing user accounts, handling secure password hashing, and implementing JWT-based token authentication, freeing you to focus on your core application logic.

Whether you're building a new API from scratch or integrating authentication into an existing FastAPI project, `fastapi_auth` offers a comprehensive solution to manage users and protect your endpoints with industry-standard security practices.

## ✨ Features

*   **User Management**: Seamless user registration, login, and retrieval functionalities.
*   **Secure Password Hashing**: Leverages industry-standard hashing techniques (e.g., `passlib` with Bcrypt) to store passwords securely.
*   **JWT Authentication**: Implements JSON Web Token (JWT) based authentication for stateless and scalable API security, supporting access token generation and validation.
*   **Database Integration**: Designed to work with various relational databases (e.g., PostgreSQL, SQLite, MySQL) via SQLAlchemy's asynchronous capabilities.
*   **FastAPI Integration**: Utilizes FastAPI's powerful dependency injection system for easy route protection and current user retrieval.
*   **Extensible & Customizable**: Built with extensibility in mind, allowing easy adaptation of user models, authentication flows, and database configurations to specific project requirements.
*   **OAuth2 Password Flow**: Ready-to-use implementation of the OAuth2 Password Flow for token acquisition.

## 📦 Installation

To get started with `fastapi_auth`, clone the repository and install the necessary dependencies.

```bash
# 1. Clone the repository
git clone https://github.com/your-org/fastapi_auth.git # Replace with your repository URL
cd fastapi_auth

# 2. Create and activate a virtual environment
python -m venv venv
source venv/bin/activate # On Windows: .\venv\Scripts\activate

# 3. Install dependencies
# It is recommended to have a requirements.txt file.
# If not present, you might need to install core packages manually:
pip install fastapi uvicorn "python-jose[cryptography]" "passlib[bcrypt]" "sqlalchemy[asyncio]" aiosqlite
```

### Running the Application

After installation, you can run the FastAPI application using Uvicorn:

```bash
uvicorn main:app --reload
```

This will start the development server, typically accessible at `http://127.0.0.1:8000`.

## 🚀 Usage Examples

Below is a simplified example demonstrating how you might integrate `fastapi_auth` into your `main.py` file, assuming its core components (like `auth`, `database`, `models`) are structured to be easily importable or extended.

This example covers basic database setup, user model definition, registration, login, and a protected endpoint.

```python
# main.py
import os
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel
from sqlalchemy import Column, Integer, String, Boolean
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from passlib.context import CryptContext
from jose import jwt, JWTError

# --- Configuration (using environment variables for sensitive data) ---
# It's highly recommended to use a .env file and load it with python-dotenv
# Example:
# from dotenv import load_dotenv
# load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./test.db")
SECRET_KEY = os.getenv("SECRET_KEY", "your-super-secret-jwt-key-replace-this") # IMPORTANT: Change this!
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 30))

# --- Database Setup ---
engine = create_async_engine(DATABASE_URL, echo=True)
Base = declarative_base()
async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

async def get_db():
    async with async_session() as session:
        yield session
        await session.close() # Ensure session is closed after use

# --- User Database Model (Extend or use the one provided by fastapi_auth.models) ---
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True, nullable=True)
    hashed_password = Column(String)
    is_active = Column(Boolean, default=True)

# --- Pydantic Models for API Requests/Responses ---
class UserCreate(BaseModel):
    username: str
    password: str
    email: Optional[str] = None

class UserInDB(BaseModel):
    id: int
    username: str
    email: Optional[str] = None
    is_active: bool

    class Config:
        orm_mode = True # Enable ORM mode for SQLAlchemy integration

# --- Password Hashing and JWT Utilities ---
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# --- Authentication Service Functions ---
async def get_user_by_username(db: AsyncSession, username: str):
    # This would typically be in fastapi_auth.database or a service layer
    from sqlalchemy.future import select
    result = await db.execute(select(User).filter(User.username == username))
    return result.scalars().first()

async def authenticate_user(db: AsyncSession, username: str, password: str):
    user = await get_user_by_username(db, username)
    if not user or not verify_password(password, user.hashed_password):
        return None
    return user

# --- FastAPI Application Setup ---
app = FastAPI(title="FastAPI Auth Example")

# Event handlers for database connection management
@app.on_event("startup")
async def startup_event():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all) # Create tables if they don't exist

@app.on_event("shutdown")
async def shutdown_event():
    await engine.dispose() # Close database connections

# --- Authentication Routes (as you might find in routes/user.py or auth.py) ---
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

@app.post("/token", tags=["Auth"])
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: AsyncSession = Depends(get_db)):
    user = await authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/register", response_model=UserInDB, tags=["Auth"])
async def register_user(user_create: UserCreate, db: AsyncSession = Depends(get_db)):
    db_user = await get_user_by_username(db, username=user_create.username)
    if db_user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username already registered")
    
    hashed_password = get_password_hash(user_create.password)
    new_user = User(username=user_create.username, hashed_password=hashed_password, email=user_create.email)
    
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    return new_user

# --- Protected Endpoint Example ---
async def get_current_user(token: str = Depends(oauth2_scheme), db: AsyncSession = Depends(get_db)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Could not validate credentials")
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Could not validate credentials")
    
    user = await get_user_by_username(db, username=username)
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user

@app.get("/users/me", response_model=UserInDB, tags=["Users"])
async def read_users_me(current_user: UserInDB = Depends(get_current_user)):
    """
    Retrieves the current authenticated user's information.
    """
    return current_user
```

## ⚙️ Configuration

`fastapi_auth` is designed to be easily configurable, primarily through environment variables. This approach keeps sensitive information out of your codebase and allows for flexible deployment across different environments.

It's highly recommended to use a `.env` file in your project root to manage these variables locally. You can then load them using a library like `python-dotenv`.

Here's an example `.env` file:

```dotenv
# Database Connection String
# Example for SQLite (development):
DATABASE_URL="sqlite+aiosqlite:///./test.db"
# Example for PostgreSQL (production):
# DATABASE_URL="postgresql+asyncpg://user:password@host:port/dbname"

# JWT Secret Key - CRITICAL FOR SECURITY!
# Generate a strong, random key for production:
# python -c "import os; print(os.urandom(24).hex())"
SECRET_KEY="your-super-secure-jwt-key-change-this-in-production!"

# JWT Algorithm (e.g., HS256, RS256)
ALGORITHM="HS256"

# Access Token Expiration Time (in minutes)
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

## 📚 API Documentation

As a FastAPI application, `fastapi_auth` automatically generates interactive API documentation based on the OpenAPI standard.

*   **Swagger UI**: Access the interactive API documentation at `/docs` (e.g., `http://127.0.0.1:8000/docs`).
*   **ReDoc**: Access the alternative API documentation at `/redoc` (e.g., `http://127.0.0.1:8000/redoc`).

These interfaces allow you to explore the available endpoints, their expected inputs, and sample outputs directly from your browser.

## 🤝 Contributing

We welcome contributions to `fastapi_auth`! If you have suggestions for improvements, new features, or bug fixes, please follow these steps:

1.  **Fork** the repository.
2.  **Clone** your forked repository.
3.  Create a new **branch** for your feature or bug fix (`git checkout -b feature/your-feature-name` or `bugfix/your-bug-name`).
4.  Make your **changes**, adhering to the existing code style.
5.  Write **tests** for your changes (if applicable) and ensure all existing tests pass.
6.  **Commit** your changes with clear and concise messages.
7.  **Push** your branch to your forked repository.
8.  Open a **Pull Request** to the `main` branch of the original repository, describing your changes in detail.

## 📄 License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.