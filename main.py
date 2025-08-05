from fastapi import FastAPI, Depends, HTTPException, Request, Security
from jose import jwt, JWTError
from auth import SECRET_KEY, ALGORITHM
from routes.user import router as user_router
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

bearer_scheme = HTTPBearer()

app = FastAPI()
app.include_router(user_router)

def get_current_user(request: Request):
    token = request.headers.get("Authorization")
    if not token:
        raise HTTPException(status_code=401, detail="Missing token")
    
    try:
        token = token.split(" ")[1]
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload["sub"]
    except JWTError:
        raise HTTPException(status_code=403, detail="Invalid token")

@app.get("/profile")
def read_profile(credentials: HTTPAuthorizationCredentials = Security(bearer_scheme)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_email = payload["sub"]
        return {"message": f"Welcome, {user_email}"}
    except JWTError:
        raise HTTPException(status_code=403, detail="Invalid token")

