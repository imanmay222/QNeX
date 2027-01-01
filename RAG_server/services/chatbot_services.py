import re
from typing import Dict, List, Optional

from schema.chatbot_schema import ChatbotRequest
from services import retrieval_service


def build_retrieval_query(request: ChatbotRequest) -> str:
    """Enrich the student prompt with relevant question text so vector search matches PDF chunks."""
    parts = [request.prompt.strip()]
    questions = request.question_context.questions or []

    if request.question_context.testTitle:
        parts.append(request.question_context.testTitle)

    # Include the single filtered question or any question numbers referenced in the prompt.
    matches = re.findall(r"(?:\bquestions?\b|\bq\.?|#)\s*(\d+)\b", request.prompt, flags=re.IGNORECASE)
    referenced_nums = {int(n) for n in matches}

    if len(questions) == 1:
        q = questions[0]
        parts.append(
            f"{q.question} {q.options.option_A} {q.options.option_B} {q.options.option_C} {q.options.option_D}".strip()
        )
    elif referenced_nums:
        for q in questions:
            if q.questionNo in referenced_nums:
                parts.append(
                    f"{q.question} {q.options.option_A} {q.options.option_B} {q.options.option_C} {q.options.option_D}".strip()
                )

    return " ".join(part for part in parts if part)


def retrieve_relevant_chunks(document_id: str, retrieval_query: str, top_k: int = 8) -> List[Dict]:
    """Retrieve matching PDF chunks from Pinecone using the existing retrieval service."""
    return retrieval_service.retreive_context(document_id, retrieval_query, top_k)


def format_sources(context: Optional[List[Dict]]) -> List[Dict]:
    """Extract clean source metadata from retrieved Pinecone chunks."""
    return [
        {
            "chunk_id": chunk["chunk_id"],
            "page_number": chunk["page_number"],
            "score": chunk["score"],
        }
        for chunk in (context or [])
    ]


def build_chatbot_response(
    request: ChatbotRequest,
    mode: str,
    answer: str,
    context: Optional[List[Dict]],
) -> Dict:
    """Assemble the final structured chatbot response payload."""
    return {
        "success": True,
        "mode": mode,
        "test_id": request.test_id,
        "document_id": request.document_id,
        "answer": answer,
        "sources": format_sources(context),
    }
