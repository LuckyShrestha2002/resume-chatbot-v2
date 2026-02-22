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


SYSTEM_PROMPT = "You are a professional assistant. Answer the user's question using ONLY the provided resume content. Be concise and use the third person."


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
    Generate a professional AI response using Groq.
    """
    groq_client = get_groq_client()

    # 1. Prepare Content
    # resume_text and resume_sections are already structured thanks to resume_parser fixes
    resume_data = get_resume_context(resume_text, resume_sections)
    
    # 2. Relevancy Check
    quick_irrelevant = is_likely_irrelevant(user_message)

    # 3. Handle Greetings (Force clean response)
    msg_clean = user_message.lower().strip().replace(".", "").replace("!", "")
    if msg_clean in ["hi", "hello", "hey", "greeting", "greetings"]:
        return {
            "reply": "Hello! I am a professional assistant representing the resume owner. I'd be happy to answer any questions you have about their work experience, education, or skills. How can I help you today?",
            "is_relevant": True,
        }

    # 4. Build Message Sequence
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
    ]

    # Add history
    for msg in conversation_history[-2:]:
        messages.append({"role": msg["role"], "content": msg["content"]})

    # Add user message with context
    messages.append({
        "role": "user", 
        "content": f"Question: {user_message}\n\nRefer to this resume content to answer:\n{resume_data}"
    })

    try:
        response = groq_client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=messages,
            temperature=0.1, # Minimized for maximum accuracy
            max_tokens=250,  # Strict limit for single role answers
            top_p=1.0,
            # Aggressive stop sequences (Max 4 for Groq)
            stop=None,
        )

        reply = response.choices[0].message.content

        return {
            "reply": reply,
            "is_relevant": not quick_irrelevant,
        }

    except Exception as e:
        print(f"Groq API error: {e}")
        return {
            "reply": "I'm sorry, I'm experiencing some technical difficulties right now. Please try again in a moment.",
            "is_relevant": True,
        }
