from datetime import datetime, timezone
from uuid import uuid4

from pymongo import ASCENDING # type: ignore
from pymongo.errors import DuplicateKeyError # type: ignore

from config.mongodb_config import get_documents_collection

documents = get_documents_collection()

EMBEDDING_MODEL = "all-MiniLM-L6-v2"
PIPELINE_VERSION = "v1"


def create_document_indexes():
    documents.create_index(
        [
            ("file_hash", ASCENDING),
            ("embedding_model", ASCENDING),
            ("pipeline_version", ASCENDING)
        ],
        unique=True,
        name="unique_document_pipeline"
    )


def register_document(file_name: str,file_hash: str,total_pages: int):
    now = datetime.now(timezone.utc)
    document = {
        "document_id": str(uuid4()),
        "file_name": file_name,
        "file_hash": file_hash,
        "embedding_model": EMBEDDING_MODEL,
        "pipeline_version": PIPELINE_VERSION,
        "status": "processing", #to be updated later---> bcz mongodb might have the document , but vectors not stored in pinecone, so we need this status, when upsert is done then mark status as completed.
        "total_pages": total_pages,
        "total_chunks": 0, #to be updated later
        "created_at": now,
        "updated_at": now
    }

    try:
        documents.insert_one(document)
        return {
            "is_new": True,
            "document": document
        }

    except DuplicateKeyError:
        existing_document = documents.find_one({
            "file_hash": file_hash,
            "embedding_model": EMBEDDING_MODEL,
            "pipeline_version": PIPELINE_VERSION
        })

        return {
            "is_new": False,
            "document": existing_document
        }


def mark_document_completed(document_id: str,total_chunks: int):
    documents.update_one(
        {"document_id": document_id},
        {
            "$set": {
                "status": "completed",
                "total_chunks": total_chunks,
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )


def mark_document_failed(document_id: str):
    documents.update_one(
        {"document_id": document_id},
        {
            "$set": {
                "status": "failed",
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )