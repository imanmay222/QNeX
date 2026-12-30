from services import retrieval_service

def generate_question_from_embeddings(test_id:str,query:str,top_k:int):
    return retrieval_service.retreive_context(test_id,query,top_k)
