import redis
import os

# redis_client = redis.Redis(
#     host=os.getenv("REDIS_HOST"),
#     port=int(os.getenv("REDIS_PORT")),
#     password=os.getenv("REDIS_PASSWORD"),
#     decode_responses=True
# )

redis_client = redis.from_url(
    os.getenv("REDIS_URL"),
    decode_responses=True
)