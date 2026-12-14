import os
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()
API_KEY = os.getenv("OPENAI_API_KEY", "")
MODEL = os.getenv("OPENAI_REALTIME_TRANSLATION_MODEL", "gpt-realtime-translate")
ALLOWED = {"km", "en", "zh", "vi", "th", "id"}

app = FastAPI(title="SINET Bidirectional Live Voice Translator", version="3.0.0")
origins = [v.strip() for v in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if v.strip()]
app.add_middleware(
    CORSMiddleware, allow_origins=origins, allow_credentials=True,
    allow_methods=["GET", "POST"], allow_headers=["Content-Type", "Authorization"]
)

class SessionRequest(BaseModel):
    target_language: str = Field(default="km", min_length=2, max_length=2)

@app.get("/health")
async def health():
    return {"status": "ok", "service": "sinet-bidirectional-live-translator", "version": "3.0.0"}

@app.post("/api/live/session")
async def create_live_session(body: SessionRequest):
    if body.target_language not in ALLOWED:
        raise HTTPException(400, "Unsupported target language. Choose km, en, zh, vi, th or id.")
    if not API_KEY:
        raise HTTPException(503, "OPENAI_API_KEY is not configured on the server.")
    payload = {"session": {"model": MODEL, "audio": {"output": {"language": body.target_language}}}}
    try:
        async with httpx.AsyncClient(timeout=25) as client:
            response = await client.post(
                "https://api.openai.com/v1/realtime/translations/client_secrets",
                headers={"Authorization": f"Bearer {API_KEY}", "Content-Type": "application/json"},
                json=payload
            )
        if response.is_error:
            try: detail = response.json()
            except Exception: detail = response.text[:500]
            raise HTTPException(response.status_code, detail)
        return response.json()
    except httpx.RequestError as exc:
        raise HTTPException(502, f"Could not create translation session: {str(exc)[:250]}")
