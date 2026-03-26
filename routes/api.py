from flask import Blueprint, jsonify, request
from utils.llm_helper import generate_quiz_question, evaluate_quiz_answer
from database import get_db

api_bp = Blueprint('api', __name__)

@api_bp.route('/generate-question', methods=['GET'])
def api_generate_question():
    """Generates a random real estate question."""
    difficulty = request.args.get('difficulty', 'medium')
    try:
        question_data = generate_quiz_question(difficulty)
        return jsonify({"status": "success", "data": question_data}), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@api_bp.route('/evaluate-answer', methods=['POST'])
def api_evaluate_answer():
    """Evaluates the user's answer and saves to SQLite."""
    data = request.json
    question_data = data.get('question_data')
    user_answer = data.get('user_answer')
    
    if not question_data or not user_answer:
         return jsonify({"status": "error", "message": "Missing question or user answer"}), 400
         
    try:
        # 1. Ask LLM to evaluate the answer
        feedback = evaluate_quiz_answer(question_data, user_answer)
        
        # 2. Save result to SQLite
        db = get_db()
        cursor = db.cursor()
        cursor.execute('''
            INSERT INTO attempts (question, user_answer, ideal_answer, score, explanation, mistakes, suggestion)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            question_data.get('question'),
            user_answer,
            feedback.get('ideal_answer'),
            feedback.get('score'),
            feedback.get('explanation'),
            feedback.get('mistakes'),
            feedback.get('suggestion')
        ))
        db.commit()
        
        # We can also add the insert ID to the response if desired
        feedback['attempt_id'] = cursor.lastrowid
        
        return jsonify({"status": "success", "data": feedback}), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@api_bp.route('/history', methods=['GET'])
def api_history():
    """Fetch all history attempts from the database."""
    try:
        db = get_db()
        cursor = db.cursor()
        cursor.execute('SELECT * FROM attempts ORDER BY timestamp DESC')
        rows = cursor.fetchall()
        
        attempts = []
        for row in rows:
            attempts.append(dict(row))
            
        return jsonify({"status": "success", "data": attempts}), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500
