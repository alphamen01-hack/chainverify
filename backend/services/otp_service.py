import os
from twilio.rest import Client
from dotenv import load_dotenv

load_dotenv()

client = Client(
    os.getenv("TWILIO_ACCOUNT_SID"),
    os.getenv("TWILIO_AUTH_TOKEN")
)

SERVICE_SID = os.getenv("TWILIO_VERIFY_SERVICE_SID")


def send_otp(phone: str):
    return client.verify.v2.services(SERVICE_SID).verifications.create(
        to=phone,
        channel="sms"
    )


def verify_otp(phone: str, otp: str):
    result = client.verify.v2.services(SERVICE_SID).verification_checks.create(
        to=phone,
        code=otp
    )
    return result.status == "approved"
