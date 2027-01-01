from typing import List, Optional, Union
from pydantic import BaseModel, Field, field_validator # type: ignore

class QuestionOptions(BaseModel):
    option_A: str = ""
    option_B: str = ""
    option_C: str = ""
    option_D: str = ""


class QuestionContextItem(BaseModel):
    questionNo: int = Field(..., ge=1)
    question: str
    options: QuestionOptions
    ans: str


class QuestionContext(BaseModel):
    testTitle: str = ""
    description: str = ""
    questions: List[QuestionContextItem] = Field(default_factory=list)


class AttemptContext(BaseModel):
    score: Union[int, float] = 0
    totalScore: Union[int, float] = 0
    attemptedOn: str = ""
    response: List[Optional[str]] = Field(default_factory=list)


class ChatbotRequest(BaseModel):
    test_id: Optional[str] = None
    q_no: Optional[int] = None
    document_id: Optional[str] = None
    question_context: QuestionContext
    attempt_context: AttemptContext
    prompt: str

    @field_validator("prompt")
    @classmethod
    def validate_prompt(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("prompt cannot be empty.")
        return cleaned

    @field_validator("document_id", mode="before")
    @classmethod
    def normalize_document_id(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        if isinstance(value, str):
            cleaned = value.strip()
            return cleaned if cleaned else None
        return str(value).strip() or None