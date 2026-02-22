import asyncio
from app.database import connect_db, get_db, close_db
from app.services.groq_service import get_chat_response
from app.config import settings

async def test_chat():
    await connect_db()
    db = get_db()
    
    resume = await db.resumes.find_one({"is_active": True})
    if not resume:
        print("No active resume found!")
        await close_db()
        return

    print(f"Testing with resume: {resume['filename']}")
    
    # Test various aspects of the resume
    questions = [
        "What are the key skills?",
        "Tell me about the work experience.",
        "What is their educational background?",
        "Do they have any certifications?",
        "Tell me about their projects.",
        "How can I contact them?",
        "Are they familiar with Docker and Jenkins?",
        "What are their career goals?"
    ]
    
    for q in questions:
        print(f"\nQuestion: {q}")
        result = await get_chat_response(
            user_message=q,
            resume_text=resume["raw_text"],
            resume_sections=resume.get("sections"),
            conversation_history=[]
        )
        print(f"Reply: {result['reply']}")
        print(f"Is Relevant: {result['is_relevant']}")

    await close_db()

if __name__ == "__main__":
    asyncio.run(test_chat())
