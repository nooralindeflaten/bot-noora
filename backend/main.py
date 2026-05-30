# backend/main.py

import os
from typing import List, Literal, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from pydantic import BaseModel, Field

from bot_context import BOT_NOORA_CONTEXT

load_dotenv()

api_key = os.getenv("OPENAI_API_KEY")
if not api_key:
    raise RuntimeError("OPENAI_API_KEY is missing. Add it to your .env file.")

client = OpenAI(api_key=api_key)

app = FastAPI(title="Bot-Noora API", version="0.1.0")

# For local testing and GitHub Pages later.
# Replace/add your live GitHub Pages URL when deployed.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:3000",
        "http://localhost:3000",
        "https://nooralindeflaten.github.io",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=3000)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)
    history: Optional[List[ChatMessage]] = Field(default_factory=list)


class ChatResponse(BaseModel):
    answer: str


@app.get("/")
def health_check():
    return {"status": "ok", "service": "Bot-Noora API"}


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    try:
        safe_history = request.history[-8:] if request.history else []

        history_text = ""
        for item in safe_history:
            history_text += f"{item.role.upper()}: {item.content}\n"

        prompt = f"""
{BOT_NOORA_CONTEXT}

Conversation history:
{history_text}

User question:
{request.message}

Answer as Bot-Noora. Keep the answer friendly, specific, and concise.
If the question is unrelated to Noora, her portfolio, her projects, or her skills, gently redirect back to the portfolio.
"""

        response = client.responses.create(
            model="gpt-4.1-mini",
            input=prompt,
            temperature=0.4,
            max_output_tokens=450,
        )

        answer = response.output_text.strip()

        return ChatResponse(answer=answer)

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Bot-Noora failed to answer: {str(exc)}"
        )