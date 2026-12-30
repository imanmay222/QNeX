from config.pinecone_config import get_pinecone_index

index = get_pinecone_index()


def store_embeddings(embedded_chunks, doc_id)->int:
    vectors = []
    for chunk in embedded_chunks:
        vector_id = (
            f"{doc_id}_page{chunk['page_number']}"
            f"_chunk{chunk['index']}"
        )

        vector = {
            "id": vector_id,
            "values": chunk["embedding"],

            #meta data will help during the retrieval time.
            "metadata": {
                "document_id": doc_id,
                "page_number": chunk["page_number"],
                "index": chunk["index"],
                "length": chunk["length"],
                "chunk": chunk["chunk"]
            }
        }

        vectors.append(vector)

    if vectors:
        index.upsert(vectors=vectors) #insert in pinecone vectorDB.

    print("Stored in PineCone",len(vectors))
    return len(vectors)
print(index.describe_index_stats())