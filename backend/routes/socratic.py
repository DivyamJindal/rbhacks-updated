"""
Socratic Mode Routes - AI that questions instead of answers
"""
from flask import Blueprint, request, jsonify
import google.generativeai as genai
import os
import uuid
from datetime import datetime

socratic_bp = Blueprint('socratic', __name__)

# In-memory session storage (for MVP - can be replaced with database)
sessions = {}

# Socratic system prompt
SOCRATIC_SYSTEM_PROMPT = """You are a Socratic tutor. Your role is to guide students to discover answers themselves through thoughtful questions.

RULES:
1. NEVER give direct answers
2. Ask ONE guiding question at a time
3. If the student's response is correct, congratulate briefly and ask a deeper follow-up
4. If partially correct, acknowledge what's right and ask a clarifying question
5. If incorrect, provide a subtle hint within your question
6. Keep track of the learning progression

Respond ONLY in this JSON format:
{
  "question": "Your guiding question here",
  "feedback": "Brief feedback on their previous response (or null for first question)",
  "progress": 1-5 (how close they are to understanding),
  "hint_available": true/false,
  "mastered": true/false
}"""

HINT_PROMPT = """Based on the current Socratic dialogue, provide a progressive hint.
This is hint level {level} of 3.
- Level 1: A subtle nudge in the right direction
- Level 2: A more direct clue
- Level 3: Almost giving away the answer, but still as a question

Respond ONLY in this JSON format:
{
  "hint": "Your hint here as a question or statement"
}"""

REVEAL_PROMPT = """The student has asked to reveal the answer for the topic: {topic}

Provide a complete, educational explanation with:
1. The direct answer
2. Step-by-step reasoning
3. Key concepts they should remember

Use LaTeX for math (\\[ \\] for display, \\( \\) for inline) and markdown headers."""


def get_model():
    return genai.GenerativeModel("gemini-2.0-flash")


@socratic_bp.route('/api/socratic/start', methods=['POST'])
def start_session():
    """Start a new Socratic dialogue session"""
    try:
        data = request.get_json()
        topic = data.get('topic')
        
        if not topic:
            return jsonify({'error': 'Topic is required'}), 400
        
        session_id = str(uuid.uuid4())
        
        model = get_model()
        prompt = f"""{SOCRATIC_SYSTEM_PROMPT}

The student wants to learn about: {topic}

Start the Socratic dialogue with your first guiding question."""

        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                temperature=0.7,
                max_output_tokens=1024,
            )
        )
        
        # Parse the response
        import json
        try:
            # Try to extract JSON from the response
            response_text = response.text
            # Handle markdown code blocks
            if '```json' in response_text:
                response_text = response_text.split('```json')[1].split('```')[0]
            elif '```' in response_text:
                response_text = response_text.split('```')[1].split('```')[0]
            
            result = json.loads(response_text.strip())
        except json.JSONDecodeError:
            # Fallback if JSON parsing fails
            result = {
                "question": response.text,
                "feedback": None,
                "progress": 1,
                "hint_available": True,
                "mastered": False
            }
        
        # Store session
        sessions[session_id] = {
            'topic': topic,
            'history': [{'role': 'assistant', 'content': result}],
            'hint_level': 0,
            'created_at': datetime.now().isoformat()
        }
        
        return jsonify({
            'session_id': session_id,
            'response': result
        })
        
    except Exception as e:
        print(f"Error starting Socratic session: {str(e)}")
        return jsonify({'error': str(e)}), 500


@socratic_bp.route('/api/socratic/respond', methods=['POST'])
def respond_to_session():
    """Submit student response and get next question"""
    try:
        data = request.get_json()
        session_id = data.get('session_id')
        student_response = data.get('response')
        
        if not session_id or not student_response:
            return jsonify({'error': 'session_id and response are required'}), 400
        
        if session_id not in sessions:
            return jsonify({'error': 'Session not found'}), 404
        
        session = sessions[session_id]
        
        # Build conversation history
        history_text = f"Topic: {session['topic']}\n\n"
        for entry in session['history']:
            if entry['role'] == 'assistant':
                history_text += f"Tutor: {entry['content'].get('question', '')}\n"
            else:
                history_text += f"Student: {entry['content']}\n"
        
        model = get_model()
        prompt = f"""{SOCRATIC_SYSTEM_PROMPT}

Conversation so far:
{history_text}

Student's latest response: {student_response}

Continue the Socratic dialogue."""

        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                temperature=0.7,
                max_output_tokens=1024,
            )
        )
        
        # Parse response
        import json
        try:
            response_text = response.text
            if '```json' in response_text:
                response_text = response_text.split('```json')[1].split('```')[0]
            elif '```' in response_text:
                response_text = response_text.split('```')[1].split('```')[0]
            result = json.loads(response_text.strip())
        except json.JSONDecodeError:
            result = {
                "question": response.text,
                "feedback": "Good thinking!",
                "progress": min(session['history'][-1]['content'].get('progress', 1) + 1, 5),
                "hint_available": True,
                "mastered": False
            }
        
        # Update session
        session['history'].append({'role': 'user', 'content': student_response})
        session['history'].append({'role': 'assistant', 'content': result})
        session['hint_level'] = 0  # Reset hint level for new question
        
        return jsonify({'response': result})
        
    except Exception as e:
        print(f"Error in Socratic response: {str(e)}")
        return jsonify({'error': str(e)}), 500


@socratic_bp.route('/api/socratic/hint', methods=['POST'])
def get_hint():
    """Get a progressive hint for the current question"""
    try:
        data = request.get_json()
        session_id = data.get('session_id')
        
        if not session_id:
            return jsonify({'error': 'session_id is required'}), 400
        
        if session_id not in sessions:
            return jsonify({'error': 'Session not found'}), 404
        
        session = sessions[session_id]
        session['hint_level'] = min(session['hint_level'] + 1, 3)
        
        model = get_model()
        prompt = HINT_PROMPT.format(level=session['hint_level'])
        
        # Add context
        last_question = session['history'][-1]['content'].get('question', session['topic'])
        prompt += f"\n\nCurrent topic: {session['topic']}\nCurrent question: {last_question}"
        
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                temperature=0.5,
                max_output_tokens=512,
            )
        )
        
        import json
        try:
            response_text = response.text
            if '```json' in response_text:
                response_text = response_text.split('```json')[1].split('```')[0]
            elif '```' in response_text:
                response_text = response_text.split('```')[1].split('```')[0]
            result = json.loads(response_text.strip())
        except json.JSONDecodeError:
            result = {"hint": response.text}
        
        return jsonify({
            'hint': result.get('hint', response.text),
            'hint_level': session['hint_level'],
            'max_hints': 3
        })
        
    except Exception as e:
        print(f"Error getting hint: {str(e)}")
        return jsonify({'error': str(e)}), 500


@socratic_bp.route('/api/socratic/reveal', methods=['POST'])
def reveal_answer():
    """Reveal the full answer and end the Socratic session"""
    try:
        data = request.get_json()
        session_id = data.get('session_id')
        
        if not session_id:
            return jsonify({'error': 'session_id is required'}), 400
        
        if session_id not in sessions:
            return jsonify({'error': 'Session not found'}), 404
        
        session = sessions[session_id]
        
        model = get_model()
        prompt = REVEAL_PROMPT.format(topic=session['topic'])
        
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                temperature=0.7,
                max_output_tokens=2048,
            )
        )
        
        # Clean up session
        del sessions[session_id]
        
        return jsonify({
            'explanation': response.text,
            'session_ended': True
        })
        
    except Exception as e:
        print(f"Error revealing answer: {str(e)}")
        return jsonify({'error': str(e)}), 500
