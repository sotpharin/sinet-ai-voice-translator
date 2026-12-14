import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import app as voice_app


class VoiceSessionApiTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(voice_app.app)

    def test_health_endpoint(self):
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")

    def test_rejects_unsupported_target_language(self):
        response = self.client.post("/api/live/session", json={"target_language": "xx"})
        self.assertEqual(response.status_code, 400)

    def test_requires_server_side_api_key(self):
        with patch.object(voice_app, "API_KEY", ""):
            response = self.client.post("/api/live/session", json={"target_language": "en"})
        self.assertEqual(response.status_code, 503)
        self.assertIn("OPENAI_API_KEY", response.json()["detail"])

    def test_accepts_supported_language_codes_at_validation_layer(self):
        for language in ("km", "en", "zh", "vi", "th", "id"):
            response = self.client.post("/api/live/session", json={"target_language": language})
            # Without a server key, supported languages reach the configuration guard.
            self.assertEqual(response.status_code, 503, language)


if __name__ == "__main__":
    unittest.main()
