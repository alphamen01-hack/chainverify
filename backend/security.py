from jose import jwt
from config import SECRET_KEY

def create_token(user_id: str):
    return jwt.encode({"user_id": user_id}, SECRET_KEY, algorithm="HS256")
