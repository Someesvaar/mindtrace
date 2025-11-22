import os
import tempfile
from groq import Groq
from dotenv import load_dotenv
from fastapi import UploadFile

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY not set. Create a .env file with GROQ_API_KEY=your_key_here")

client = Groq(api_key=GROQ_API_KEY)


async def transcribe_audio_file(upload_file: UploadFile) -> str:
    """
    Use Groq Whisper to transcribe an uploaded audio file.

    We write the UploadFile bytes to a temporary file with a proper audio
    extension so Groq can correctly detect the file type. This keeps the
    audio pipeline separate from the text pipeline.
    """
    try:
        # Read full content from FastAPI UploadFile
        contents = await upload_file.read()

        # Choose an extension that Groq accepts. We're recording as webm in frontend.
        # If you later change frontend to record wav, change suffix to ".wav".
        suffix = ".webm"

        # Write to a named temporary file so Groq sees a real filename with extension
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(contents)
            tmp_path = tmp.name

        # Open the temp file for Groq
        with open(tmp_path, "rb") as f:
            transcription = client.audio.transcriptions.create(
                model="whisper-large-v3",
                file=f,
            )

        # Extract text depending on SDK response shape
        text = getattr(transcription, "text", None) or getattr(transcription, "output_text", None)
        if not text and isinstance(transcription, dict):
            text = transcription.get("text") or transcription.get("output_text")

        if not text:
            raise RuntimeError("No text field returned from Whisper transcription")

        return text

    except Exception as e:
        raise RuntimeError(f"Audio transcription failed: {e}")
