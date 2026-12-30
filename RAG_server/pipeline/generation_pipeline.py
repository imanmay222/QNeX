from services import retrieval_service

def generate_question_from_embeddings(doc_id:str,query:str,top_k:int):
    return retrieval_service.retreive_context(doc_id,query,top_k)