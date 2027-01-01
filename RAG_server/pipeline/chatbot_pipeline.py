import asyncio

from schema.chatbot_schema import ChatbotRequest
from services import chatbot_services
from services.LLM_service import generate_chatbot_response


async def run_chatbot_pipeline(request: ChatbotRequest) -> dict:
    context = None
    mode = "direct"

    # If document_id exists, retrieve relevant chunks from Pinecone in a worker thread.
    if request.document_id:
        mode = "rag"
        retrieval_query = chatbot_services.build_retrieval_query(request)
        context = await asyncio.to_thread(
            chatbot_services.retrieve_relevant_chunks,
            request.document_id,
            retrieval_query,
            8,
        )

    # Generate the answer via Gemini using the retrieved context (if any) + quiz/attempt context.
    answer = await generate_chatbot_response(
        prompt_text=request.prompt,
        question_context=request.question_context,
        attempt_context=request.attempt_context,
        context=context,
    )

    return chatbot_services.build_chatbot_response(
        request=request,
        mode=mode,
        answer=answer,
        context=context,
    )
