#test the store embeddings function.


# from services.vector_store_service import store_embeddings
from config.pinecone_config import get_pinecone_index
index=get_pinecone_index()

index.delete(delete_all=True)
# embedded_chunks = [
#     {
#         "page_number": 1,
#         "index": 0,
#         "chunk": "Machine learning is a subset of AI.",
#         "length": 35,
#         "embedding": [0.1] * 384
#     },
#     {
#         "page_number": 1,
#         "index": 1,
#         "chunk": "Deep learning uses neural networks.",
#         "length": 34,
#         "embedding": [0.2] * 384
#     }
# ]

# test_id = "test_001"

# # stored_count = store_embeddings(
# #     embedded_chunks,
# #     test_id
# # )

# # result=index.fetch(
# #     ids=["test_001_page1_chunk0"]
# # )

# # print(result)


# print(index.)