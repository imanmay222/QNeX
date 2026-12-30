from config.pinecone_config import get_pinecone_index

index = get_pinecone_index()


def store_embeddings(embedded_chunks, doc_id):
    try:
        BATCH_SIZE = 50

        for increment in range(0, len(embedded_chunks), BATCH_SIZE):

            vectors = []

            for j in range(increment, min(increment + BATCH_SIZE, len(embedded_chunks))):

                chunk = embedded_chunks[j]

                vector_id = (
                    f"{doc_id}_page{chunk['page_number']}"
                    f"_chunk{chunk['index']}"
                )

                vector = {
                    "id": vector_id,
                    "values": chunk["embedding"],

                    # Metadata will help during retrieval time.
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
                index.upsert(vectors=vectors)
                print("Stored in PineCone", len(vectors))

        print(index.describe_index_stats())

    except Exception as e:
        print(f"Exception occurred: {str(e)}")
        raise