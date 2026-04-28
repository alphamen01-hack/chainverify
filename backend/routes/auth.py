from fastapi import APIRouter, HTTPException
from services.google_service import verify_google_token
from services.otp_service import send_otp, verify_otp
from services.captcha_service import verify_captcha
from security import create_token

router = APIRouter()

@router.post("/auth/google")
def google_login(data: dict):
    if not verify_captcha(data.get("captcha"), "google_login"):
        raise HTTPException(status_code=400, detail="Bot detected")

    email = verify_google_token(data["token"])
    if not email:
        raise HTTPException(status_code=401)

    return {"token": create_token(email)}


@router.post("/auth/send-otp")
def send_otp_route(data: dict):
    if not verify_captcha(data.get("captcha"), "send_otp"):
        raise HTTPException(status_code=400, detail="Captcha failed")

    try:
        result = send_otp(data["phone"])
        print("OTP SENT TO:", data["phone"])
        print("TWILIO STATUS:", result)

        return {"message": "OTP sent", "status": result}

    except Exception as e:
        print("TWILIO ERROR:", str(e))
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/auth/verify-otp")
def verify_otp_route(data: dict):
    if not verify_captcha(data.get("captcha"), "verify_otp"):
        raise HTTPException(status_code=400, detail="Captcha failed")

    try:
        is_valid = verify_otp(data["phone"], data["otp"])

        if not is_valid:
            raise HTTPException(status_code=400, detail="Invalid OTP")

        return {"token": create_token(data["phone"])}

    except HTTPException:
        raise

    except Exception as e:
        print("VERIFY OTP ERROR:", str(e))
        raise HTTPException(status_code=500, detail=str(e))
