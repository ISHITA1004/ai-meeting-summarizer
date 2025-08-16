import os
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from dotenv import load_dotenv
from groq import Groq
import smtplib
from email.mime.text import MIMEText
from groq import Groq

load_dotenv()

app = FastAPI()

# --- CORS ---
origins = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Groq ---
client = Groq(api_key=os.getenv("GROQ_API_KEY"))
MODEL = os.getenv("GROQ_MODEL")

# --- Email ---
SMTP_HOST = os.getenv("SMTP_HOST")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER")
SMTP_PASS = os.getenv("SMTP_PASS")
EMAIL_SENDER = os.getenv("EMAIL_SENDER", SMTP_USER)

class SummarizeBody(BaseModel):
    transcript: str
    prompt: str

class SendEmailBody(BaseModel):
    to: List[EmailStr]
    subject: Optional[str] = "Meeting Summary"
    body: str

@app.get("/")
def root():
    return {"ok": True, "service": "ai-summarizer"}

@app.post("/summarize")
def summarize(payload: SummarizeBody):
    system = (
        "You are an assistant that produces clean, structured meeting summaries. "
        "Respect the user's instruction strictly. Use bullet points and clear sections when helpful."
    )
    user = f"Instruction: {payload.prompt}\n\nTranscript:\n{payload.transcript}"

    completion = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        temperature=0.2,
        max_completion_tokens=800,
    )
    summary = completion.choices[0].message.content
    return {"summary": summary}

@app.post("/send-email")
def send_email(payload: SendEmailBody):
    msg = MIMEText(payload.body, _subtype="plain", _charset="utf-8")
    msg["Subject"] = payload.subject
    msg["From"] = EMAIL_SENDER
    msg["To"] = ", ".join(payload.to)

    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            if SMTP_USER and SMTP_PASS:
                server.login(SMTP_USER, SMTP_PASS)
            server.sendmail(EMAIL_SENDER, payload.to, msg.as_string())
        return {"sent": True}
    except Exception as e:
        return {"sent": False, "error": str(e)}

