import random
from redisConfig import redis_client
from fastapi_mail import FastMail, MessageSchema
from emailConfig import conf


async def generate_otp(email: str):

    otp = str(random.randint(100000, 999999))

    redis_client.setex(
        f"otp:{email}",
        300,      # 5 minutes expiry
        otp
    )

    message = MessageSchema(
        subject="Your OTP Code",
        recipients=[email],
        body=f"Your OTP is {otp}. It will expire in 5 minutes.",
        subtype="plain"
    )

    fm = FastMail(conf)
    await fm.send_message(message)

    return otp


def verify_otp(email: str, otp: str):

    stored_otp = redis_client.get(f"otp:{email}")

    if stored_otp is None:
        return False

    if stored_otp == otp:
        redis_client.delete(f"otp:{email}")
        return True

    return False