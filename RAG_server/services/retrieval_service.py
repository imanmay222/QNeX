from sentence_transformers import SentenceTransformer # type: ignore
from config.pinecone_config import get_pinecone_index
from fastapi import HTTPException # type: ignore
index=get_pinecone_index()

def query_embeddings(query:str)->list[float]:
    model=SentenceTransformer("all-MiniLM-L6-v2")
    embeddings=model.encode(query)
    return embeddings.tolist()



def retreive_context(test_id:str,query:str,top_k:int=10):
    #retrieve relevant context from pinecone.

    if(not test_id or len(query)==0):
        print("test_id or query is empty.")
        raise HTTPException(status_code=500,detail="test_id or query is empty.")


    embeddings=query_embeddings(query)
    results=index.query(
        vector=embeddings,
        top_k=top_k,
        filter={
            "test_id": {"$eq": test_id}
        },
        include_metadata=True
    )


    retrieved_chunks = []
    for match in results.matches:
        retrieved_chunks.append({
            "chunk_id": match.id,
            "test_id": match.metadata["test_id"],
            "page_number": match.metadata["page_number"],
            "index": match.metadata["index"],
            "chunk": match.metadata["chunk"],
            "score": match.score
        })

    return retrieved_chunks
    # return results.matches