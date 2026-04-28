import os
from dotenv import load_dotenv

load_dotenv()

RECAPTCHA_SECRET = os.getenv("RECAPTCHA_SECRET_KEY")
SECRET_KEY = "supersecretkey"
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
