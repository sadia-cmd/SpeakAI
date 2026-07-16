# SpeakAI — AI Voice Studio

A modern **text-to-speech** and **speech-to-text** web application with a pastel pink & purple SaaS-style interface.

🔗 **Live URL:** [https://speakai.24.jugaar.ai](https://speakai.24.jugaar.ai)

---

## Features

### Text to Speech (TTS)
- Convert any text into natural-sounding voice audio
- 16 English voices (US, UK, Australia)
- Adjustable speech speed (0.5x – 2.0x)
- Instant MP3 download
- Generation history

### Speech to Text (STT)
- Upload audio files (MP3, WAV, OGG, WebM, M4A)
- Record audio directly from browser microphone
- Accurate transcription powered by Whisper
- Copy transcript to clipboard

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React, Vite, TypeScript, Tailwind   |
| Backend  | FastAPI (Python)                    |
| TTS      | Edge TTS (free, no API key)         |
| STT      | faster-whisper (local, CPU)         |
| Hosting  | Nginx + PM2 + Let's Encrypt SSL    |

## Getting Started

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8200
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Production Build

```bash
cd frontend
npm run build
# Copy dist/ to your web server root
```

## API Endpoints

| Method | Endpoint         | Description             |
|--------|------------------|-------------------------|
| GET    | `/api/health`    | Health check            |
| GET    | `/api/tts/voices`| List available voices   |
| POST   | `/api/tts`       | Generate speech (JSON)  |
| POST   | `/api/stt`       | Transcribe audio (form) |

## Project Structure

```
SpeakAI/
├── backend/
│   ├── main.py              # FastAPI application
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.tsx          # Main UI components
│   │   ├── index.css        # Global styles & theme
│   │   └── main.tsx         # Entry point
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
└── README.md
```

## License

MIT
