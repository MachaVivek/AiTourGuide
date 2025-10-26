from prisma_instance import db
from prisma_client import Prisma

def get_db_instance() -> Prisma:
    return db