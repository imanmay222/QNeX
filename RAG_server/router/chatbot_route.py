from fastapi import APIRouter, HTTPException  # type: ignore

from pipeline import chatbot_pipeline
from schema.chatbot_schema import ChatbotRequest

router = APIRouter(prefix="/rag_server", tags=["Chatbot"])


@router.post("/chatbot")
async def chatbot_ask(request: ChatbotRequest):
    try:
        return await chatbot_pipeline.run_chatbot_pipeline(request)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred while processing the chatbot request: {str(e)}",
        )
