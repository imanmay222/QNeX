import hashlib

def generate_file_hash(file_bytes: bytes) -> str:
    return hashlib.sha256(file_bytes).hexdigest() #Generate a SHA-256 hash from PDF file bytes.