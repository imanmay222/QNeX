import os
import time

from pathlib import Path
from dotenv import load_dotenv # type: ignore
from pinecone import Pinecone, ServerlessSpec # type: ignore


# Load environment variables
ENV_PATH = Path(__file__).resolve().parent.parent / ".env"

load_dotenv(ENV_PATH)

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_INDEX_NAME = os.getenv("PINECONE_INDEX_NAME")

if not PINECONE_API_KEY or not PINECONE_INDEX_NAME:
    raise ValueError("Pinecone environment variables are missing")


# Initialize Pinecone client
pc = Pinecone(api_key=PINECONE_API_KEY)


# Create index if it does not exist
def create_pinecone_index():

    existing_indexes = pc.list_indexes().names()

    if PINECONE_INDEX_NAME not in existing_indexes:

        pc.create_index(
            name=PINECONE_INDEX_NAME,
            dimension=384,
            metric="cosine",
            vector_type="dense",
            spec=ServerlessSpec(
                cloud="aws",
                region="us-east-1"
            )
        )
        print("Pinecone index created successfully.")

    else:
        print("Pinecone index already exists.")


# Wait until index is ready
def wait_for_index():

    for _ in range(60):

        description = pc.describe_index(
            PINECONE_INDEX_NAME
        )

        if description.status["ready"]:
            print("Pinecone index is ready.")
            return

        time.sleep(2)

    raise TimeoutError("Pinecone index is not ready.")


# Connect to the index
def get_pinecone_index():

    return pc.Index(PINECONE_INDEX_NAME)


# Test configuration
if __name__ == "__main__":

    create_pinecone_index()

    wait_for_index()

    index = get_pinecone_index()

    print(index.describe_index_stats())