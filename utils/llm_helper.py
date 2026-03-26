import os
import json
from openai import OpenAI

def get_llm_client():
    """Initialize OpenRouter client via OpenAI module."""
    api_key = os.getenv("OPENROUTER_API_KEY")
    if not api_key or api_key == 'your_key_here':
        raise ValueError("OPENROUTER_API_KEY environment variable is missing or invalid.")
    
    return OpenAI(
        base_url="https://openrouter.ai/api/v1",
        api_key=api_key,
    )

def generate_quiz_question(difficulty="medium"):
    """
    Generate a real estate quiz question using OpenRouter.
    """
    client = get_llm_client()
    model = os.getenv("OPENROUTER_MODEL", "google/gemini-2.5-flash")

    prompt = f"""
    You are an expert Real Estate Tutor. Generate a realistic real estate quiz question.
    Difficulty: {difficulty}.
    The topic can be mortgages, property law, real estate valuation, or closing procedures.
    
    You MUST output ONLY JSON format exactly matching this structure, with no markdown code blocks around it (just raw JSON text):
    {{
        "context": "Brief property listing or scenario details...",
        "question": "The actual question (can be MCQ or descriptive)...",
        "difficulty": "{difficulty}"
    }}
    """
    
    response = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=1000
    )
    
    content = response.choices[0].message.content.strip()
    
    # Simple cleanup in case the LLM returned markdown blocks
    if content.startswith('```json'):
        content = content[7:]
    if content.startswith('```'):
         content = content[3:]
    if content.endswith('```'):
        content = content[:-3]
        
    try:
        data = json.loads(content.strip())
        return data
    except json.JSONDecodeError:
        # Fallback if the LLM didn't return valid JSON
        return {
            "context": "A 3-bed 2-bath house is listed at $500,000.",
            "question": "If the buyer offers 10% below asking price, what is the offer amount?",
            "difficulty": difficulty
        }

def evaluate_quiz_answer(question_data, user_answer):
    """
    Evaluate the user's answer and strictly return grading feedback.
    """
    client = get_llm_client()
    model = os.getenv("OPENROUTER_MODEL", "google/gemini-2.5-flash")
    
    context = question_data.get('context', '')
    question = question_data.get('question', '')
    
    prompt = f"""
    You are an Expert Real Estate Tutor reviewing a student's answer.
    Be strict but fair. Always explain reasoning clearly.
    
    Scenario / Context: {context}
    Question: {question}
    Student's Answer: {user_answer}
    
    Evaluate the answer and return ONLY a valid JSON object answering these points clearly.
    Do not wrap the text in markdown ticks. Return plain raw JSON matching this exactly:
    
    {{
        "score": <number between 0 and 10>,
        "ideal_answer": "<The correct ideal answer>",
        "explanation": "<Detailed explanation of the concept>",
        "mistakes": "<What the student did wrong, if anything. If perfect, say 'None'>",
        "suggestion": "<How the student can improve or next steps>"
    }}
    """
    
    response = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=1000
    )
    
    content = response.choices[0].message.content.strip()
    
    if content.startswith('```json'):
        content = content[7:]
    if content.startswith('```'):
         content = content[3:]
    if content.endswith('```'):
        content = content[:-3]
        
    try:
        feedback = json.loads(content.strip())
        return feedback
    except json.JSONDecodeError:
         return {
            "score": 0,
            "ideal_answer": "Error parsing LLM response",
            "explanation": "The API returned a malformed response.",
            "mistakes": "N/A",
            "suggestion": "Check OpenRouter configuration."
        }
