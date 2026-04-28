import requests
from config import RECAPTCHA_SECRET

def verify_captcha(token: str, action: str):
    url = "https://www.google.com/recaptcha/api/siteverify"

    res = requests.post(url, data={
        "secret": RECAPTCHA_SECRET,
        "response": token
    })

    data = res.json()

    if not data.get("success"):
        return False

    if data.get("action") != action:
        return False

    return data.get("score", 0) >= 0.5
