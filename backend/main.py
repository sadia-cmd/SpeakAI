"""VoiceForge — FastAPI backend for TTS (edge-tts) and STT (faster-whisper)."""
import os
import io
import uuid
import edge_tts
import asyncio
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from typing import Optional

app = FastAPI(title="VoiceForge API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Audio cache dir
AUDIO_DIR = Path("/tmp/voiceforge_audio")
AUDIO_DIR.mkdir(exist_ok=True)

# --- STT model (lazy load) ---
_whisper_model = None

def get_whisper_model():
    global _whisper_model
    if _whisper_model is None:
        from faster_whisper import WhisperModel
        print("[VoiceForge] Loading Whisper model (base)...")
        _whisper_model = WhisperModel("base", device="cpu", compute_type="int8")
        print("[VoiceForge] Whisper model loaded.")
    return _whisper_model


# --- TTS ---

class TTSRequest(BaseModel):
    text: str
    voice: str = "en-US-AriaNeural"
    speed: float = 1.0


@app.post("/api/tts")
async def tts(req: TTSRequest):
    """Convert text to speech using edge-tts."""
    if not req.text.strip():
        raise HTTPException(400, "Text cannot be empty")

    if len(req.text) > 5000:
        req.text = req.text[:5000]

    # Convert speed multiplier to edge-tts rate string
    rate = f"+{int((req.speed - 1.0) * 100)}%" if req.speed >= 1.0 else f"{int((req.speed - 1.0) * 100)}%"

    filename = f"tts_{uuid.uuid4().hex[:12]}.mp3"
    filepath = AUDIO_DIR / filename

    try:
        communicate = edge_tts.Communicate(req.text, req.voice, rate=rate)
        await communicate.save(str(filepath))
    except Exception as e:
        raise HTTPException(500, f"TTS generation failed: {str(e)}")

    audio_bytes = filepath.read_bytes()

    # Clean up
    try:
        filepath.unlink()
    except Exception:
        pass

    return Response(
        content=audio_bytes,
        media_type="audio/mpeg",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "X-Audio-File": filename,
        },
    )


@app.get("/api/tts/voices")
async def list_voices():
    """List available English voices from edge-tts."""
    voices = await edge_tts.list_voices()
    english_voices = [
        {
            "id": v["ShortName"],
            "name": v["ShortName"].split("-")[-1].replace("Neural", "").strip(),
            "lang": v["Locale"],
            "gender": v["Gender"],
        }
        for v in voices
        if v["Locale"].startswith("en-")
    ]
    return {"voices": english_voices}


# --- STT ---

@app.post("/api/stt")
async def stt(audio: UploadFile = File(...)):
    """Transcribe audio to text using faster-whisper."""
    if not audio.filename:
        raise HTTPException(400, "No audio file provided")

    # Save uploaded file
    ext = Path(audio.filename).suffix or ".wav"
    filename = f"stt_{uuid.uuid4().hex[:12]}{ext}"
    filepath = AUDIO_DIR / filename

    content = await audio.read()
    filepath.write_bytes(content)

    try:
        model = get_whisper_model()
        segments, info = model.transcribe(
            str(filepath),
            language="en",
            beam_size=5,
            vad_filter=True,
        )
        transcript_parts = []
        for segment in segments:
            transcript_parts.append(segment.text.strip())
        transcript = " ".join(transcript_parts).strip()
    except Exception as e:
        raise HTTPException(500, f"Transcription failed: {str(e)}")
    finally:
        try:
            filepath.unlink()
        except Exception:
            pass

    return {
        "transcript": transcript,
        "language": info.language,
        "duration": round(info.duration, 2),
    }


# --- Health ---

@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "VoiceForge API", "version": "1.0.0"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8200)
