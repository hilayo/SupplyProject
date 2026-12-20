import unittest
from unittest.mock import patch

import ai_service_gimini


class Gemini2AnswerTests(unittest.TestCase):

    @patch("ai_service_gimini2.call_llm")
    @patch("ai_service_gimini2.retrieve_semantic_notes")
    def test_insufficient_answer_has_no_source_ids(self, retrieve_notes, call_llm):
        retrieve_notes.return_value = [
            {"id": "N04", "text": "A supplier note.", "score": 0.9}
        ]
        call_llm.return_value = {
            "answer": "The notes do not contain enough information.",
            "source_note_ids": ["N04"]
        }

        result = ai_service_gimini.ask("What is the supplier's refund policy?")

        self.assertEqual(result["source_note_ids"], [])

    @patch("ai_service_gimini2.call_llm")
    @patch("ai_service_gimini2.retrieve_semantic_notes")
    def test_supported_answer_keeps_valid_source_ids(self, retrieve_notes, call_llm):
        retrieve_notes.return_value = [
            {"id": "N04", "text": "Lead time is 14 days.", "score": 0.9}
        ]
        call_llm.return_value = {
            "answer": "The lead time is 14 days.",
            "source_note_ids": ["N04", "UNKNOWN", "N04"]
        }

        result = ai_service_gimini.ask("What is the lead time?")

        self.assertEqual(result["source_note_ids"], ["N04"])


if __name__ == "__main__":
    unittest.main()
