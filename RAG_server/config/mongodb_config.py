import os
from pathlib import Path

from dotenv import load_dotenv # type: ignore
from pymongo import MongoClient # type: ignore

# Load environment variables from RAG_server/.env
env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(env_path)

MONGODB_URI = os.getenv("MONGODB_URI")
MONGODB_DB_NAME = os.getenv("MONGODB_DB_NAME")

if not MONGODB_URI or not MONGODB_DB_NAME:
    raise ValueError("MongoDB environment variables are missing")

# Create MongoDB client
client = MongoClient(
    MONGODB_URI,
    serverSelectionTimeoutMS=5000
)

# Select database
db = client[MONGODB_DB_NAME]

def get_database():
    return db

def get_documents_collection():
    return db["documents"]