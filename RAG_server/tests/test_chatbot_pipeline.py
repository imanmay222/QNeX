import sys
import types
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

RAG_ROOT = Path(__file__).resolve().parent.parent
if str(RAG_ROOT) not in sys.path:
    sys.path.insert(0, str(RAG_ROOT))


def _ensure_stub_modules():
    """
    Allow running tests even outside the conda environment where fastapi/pinecone/
    sentence_transformers/google-genai aren't installed globally.
    """
    if "fastapi" not in sys.modules:
        fastapi_mod = types.ModuleType("fastapi")

        class _HTTPException(Exception):
            def __init__(self, status_code=500, detail=""):
                super().__init__(detail)
                self.status_code = status_code
                self.detail = detail

        class _APIRouter:
            def __init__(self, *args, **kwargs):
                pass

            def post(self, *args, **kwargs):
                return lambda fn: fn

        fastapi_mod.HTTPException = _HTTPException
        fastapi_mod.APIRouter = _APIRouter
        sys.modules["fastapi"] = fastapi_mod

    if "dotenv" not in sys.modules:
        dotenv_mod = types.ModuleType("dotenv")
        dotenv_mod.load_dotenv = lambda *args, **kwargs: None
        sys.modules["dotenv"] = dotenv_mod

    if "google" not in sys.modules:
        google_mod = types.ModuleType("google")
        genai_mod = types.ModuleType("google.genai")
        genai_mod.Client = lambda api_key=None: SimpleNamespace(
            aio=SimpleNamespace(interactions=SimpleNamespace(create=AsyncMock()))
        )
        google_mod.genai = genai_mod
        sys.modules["google"] = google_mod
        sys.modules["google.genai"] = genai_mod

    if "pydantic" not in sys.modules:
        pydantic_mod = types.ModuleType("pydantic")

        class _BaseModel:
            def __init__(self, **kwargs):
                for k, v in kwargs.items():
                    setattr(self, k, v)

        pydantic_mod.BaseModel = _BaseModel
        pydantic_mod.Field = lambda default=None, **kwargs: default
        pydantic_mod.field_validator = lambda *args, **kwargs: (lambda fn: fn)
        sys.modules["pydantic"] = pydantic_mod

    if "config.pinecone_config" not in sys.modules:
        pc_mod = types.ModuleType("config.pinecone_config")
        pc_mod.get_pinecone_index = lambda: MagicMock()
        sys.modules["config.pinecone_config"] = pc_mod

    if "services.embeddings" not in sys.modules:
        emb_mod = types.ModuleType("services.embeddings")
        emb_mod.model = MagicMock()
        sys.modules["services.embeddings"] = emb_mod

    if "schema.question_schema" not in sys.modules:
        qs_mod = types.ModuleType("schema.question_schema")
        qs_mod.QuizInput = object
        qs_mod.QuizFormat = SimpleNamespace(model_json_schema=lambda: {})
        sys.modules["schema.question_schema"] = qs_mod


_ensure_stub_modules()


def _make_request(document_id="doc-123", prompt="Explain question 2."):
    q1 = SimpleNamespace(
        questionNo=1,
        question="What is a deadlock?",
        options=SimpleNamespace(
            option_A="Mutual wait",
            option_B="CPU burst",
            option_C="Page fault",
            option_D="Cache hit",
        ),
        ans="A",
    )
    q2 = SimpleNamespace(
        questionNo=2,
        question="Which scheduling algorithm is non-preemptive?",
        options=SimpleNamespace(
            option_A="Round Robin",
            option_B="FCFS",
            option_C="SRTF",
            option_D="MLFQ",
        ),
        ans="B",
    )
    return SimpleNamespace(
        test_id="OS101",
        q_no=2,
        document_id=document_id,
        question_context=SimpleNamespace(
            testTitle="Operating Systems",
            description="OS fundamentals",
            questions=[q1, q2],
        ),
        attempt_context=SimpleNamespace(
            score=1,
            totalScore=2,
            attemptedOn="2027-01-01",
            response=["A", "C"],
        ),
        prompt=prompt,
    )


class TestChatbotPipeline(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        import os

        os.environ.setdefault("GEMINI_API_KEY", "test-key")
        from pipeline import chatbot_pipeline
        from router import chatbot_route
        from services import LLM_service, retrieval_service

        self.chatbot_pipeline = chatbot_pipeline
        self.chatbot_route = chatbot_route
        self.LLM_service = LLM_service
        self.retrieval_service = retrieval_service

    async def test_rag_mode_when_document_id_present(self):
        req = _make_request(document_id="doc-123", prompt="Why was my answer to question 2 wrong?")
        fake_chunks = [
            {
                "chunk_id": "doc-123_page4_chunk1",
                "document_id": "doc-123",
                "page_number": 4,
                "index": 1,
                "chunk": "FCFS runs processes in arrival order without preemption.",
                "score": 0.89,
            }
        ]

        with patch.object(
            self.retrieval_service,
            "retreive_context",
            return_value=fake_chunks,
        ) as mock_retrieve, patch.object(
            self.LLM_service.client.aio.interactions,
            "create",
            new=AsyncMock(
                return_value=SimpleNamespace(
                    status="completed",
                    output_text="FCFS (Option B) is non-preemptive according to page 4.",
                )
            ),
        ) as mock_gemini:
            result = await self.chatbot_route.chatbot_ask(req)

        mock_retrieve.assert_called_once()
        call_args = mock_retrieve.call_args[0]
        self.assertEqual(call_args[0], "doc-123")
        self.assertIn("Which scheduling algorithm is non-preemptive?", call_args[1])
        self.assertEqual(call_args[2], 8)
        mock_gemini.assert_awaited_once()

        self.assertTrue(result["success"])
        self.assertEqual(result["mode"], "rag")
        self.assertEqual(result["document_id"], "doc-123")
        self.assertEqual(len(result["sources"]), 1)
        self.assertEqual(result["sources"][0]["page_number"], 4)

    async def test_direct_mode_when_document_id_is_none(self):
        req = _make_request(document_id=None, prompt="Explain question 2.")

        with patch.object(
            self.retrieval_service,
            "retreive_context",
            side_effect=AssertionError("retreive_context should not be called without document_id"),
        ), patch.object(
            self.LLM_service.client.aio.interactions,
            "create",
            new=AsyncMock(
                return_value=SimpleNamespace(
                    status="completed",
                    output_text="Option B (FCFS) is non-preemptive.",
                )
            ),
        ) as mock_gemini:
            result = await self.chatbot_route.chatbot_ask(req)

        mock_gemini.assert_awaited_once()
        self.assertTrue(result["success"])
        self.assertEqual(result["mode"], "direct")
        self.assertIsNone(result["document_id"])
        self.assertEqual(result["sources"], [])


if __name__ == "__main__":
    unittest.main()
