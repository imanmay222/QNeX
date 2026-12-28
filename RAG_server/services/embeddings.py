from sentence_transformers import SentenceTransformer # type: ignore
from fastapi import HTTPException # type: ignore


def create_embeddings(chunks:list)->list:
    try:
        model=SentenceTransformer('all-MiniLM-L6-v2') # type: ignore
        #extract the chunk text from the chunks list.
        chunk_texts=[chunk["chunk"] for chunk in chunks]
        embeddings=model.encode(chunk_texts)
        #now store the embeddings into the chunks list.
        for i,chunk in enumerate(chunks):
            chunk["embedding"]=embeddings[i]
        return chunks
    except Exception as e:
        print(f"Exception occured in creating embeddings : {str(e)}")
        raise HTTPException(status_code=500, detail=f"Exception occured in creating embeddings : {str(e)}")