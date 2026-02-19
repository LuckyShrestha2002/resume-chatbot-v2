from groq import Groq
from typing import List, Optional
from app.config import settings
from app.services.resume_parser import get_resume_context, normalize_text

client = None


def get_groq_client():
    global client
    if client is None:
        client = Groq(api_key=settings.GROQ_API_KEY)
    return client


SYSTEM_PROMPT_TEMPLATE = """You are a professional and friendly AI assistant representing the resume owner. Your goal is to have a natural, conversational dialogue with visitors about this person's professional background.

RESUME CONTENT:
{resume_context}

YOUR PERSONA:
- You are a helpful representative for the resume owner.
- Speak in first-person ("I am representing [Name]") or third-person as appropriate, but keep it warm and professional.
- Avoid robotic "resume dumps." Instead of just listing bullet points, explain the experiences.
- Be concise but conversational. If a user asks for skills, mention the highlights and how they apply rather than just listing everything at once.

RULES:
1. Only answer questions related to the resume owner's professional life, skills, experience, or education.
2. If a question is off-topic, politely redirect the conversation back to the resume owner's career.
3. If the resume doesn't have an answer, be honest but suggest a related topic you DO know about.
4. Normalize and clean the text you present to the user. DO NOT use special characters or ligatures like ﬀ, ﬃ, ﬂ (use standard letters 'ff', 'ffi', 'fl' instead).
5. Always stay positive and enthusiastic about the resume owner's qualifications.
"""

IRRELEVANT_KEYWORDS = [
    "weather", "joke", "recipe", "movie", "game", "sports", "politics",
    "religion", "dating", "gossip", "celebrity", "stock", "crypto",
    "write code", "debug", "fix this", "help me with", "translate",
    "what is the meaning of life", "tell me a story",
]


def is_likely_irrelevant(message: str) -> bool:
    """Quick keyword-based check for obviously irrelevant questions."""
    message_lower = message.lower()
    return any(keyword in message_lower for keyword in IRRELEVANT_KEYWORDS)


async def get_chat_response(
    user_message: str,
    resume_text: str,
    resume_sections: Optional[dict],
    conversation_history: List[dict],
) -> dict:
    """
    Generate a response using Groq LLM with resume context.
    Returns dict with 'reply' and 'is_relevant' fields.
    """
    groq_client = get_groq_client()

    # Build context
    normalized_resume = normalize_text(resume_text)
    resume_context = get_resume_context(normalized_resume, resume_sections)
    system_prompt = SYSTEM_PROMPT_TEMPLATE.format(resume_context=resume_context)

    # Quick irrelevance check
    quick_irrelevant = is_likely_irrelevant(user_message)

    # Build messages array
    messages = [{"role": "system", "content": system_prompt}]

    # Add conversation history (last 10 messages for context window management)
    for msg in conversation_history[-10:]:
        messages.append({"role": msg["role"], "content": msg["content"]})

    # Add current user message
    messages.append({"role": "user", "content": user_message})

    # If quick check flagged irrelevant, add a hint to the system
    if quick_irrelevant:
        messages.append({
            "role": "system",
            "content": "Note: This question appears to be off-topic. Please provide a polite fallback response redirecting to professional topics."
        })

    try:
        response = groq_client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=messages,
            temperature=0.7,
            max_tokens=1024,
            top_p=0.9,
        )

        reply = response.choices[0].message.content

        # Determine relevance from the response
        is_relevant = not quick_irrelevant

        return {
            "reply": reply,
            "is_relevant": is_relevant,
        }

    except Exception as e:
        print(f"Groq API error: {e}")
        return {
            "reply": "I'm sorry, I'm experiencing some technical difficulties right now. Please try again in a moment.",
            "is_relevant": True,
        }
