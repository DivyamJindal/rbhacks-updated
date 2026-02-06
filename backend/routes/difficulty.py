from flask import Blueprint, request, jsonify
import google.generativeai as genai
import os

difficulty_bp = Blueprint('difficulty', __name__)

# Configure Gemini API
genai.configure(api_key=os.environ.get('GEMINI_API_KEY'))
model = genai.GenerativeModel('gemini-2.0-flash')

# In-memory storage for user difficulty profiles (MVP)
user_profiles = {}

DIFFICULTY_LEVELS = {
    1: {"name": "Elementary", "description": "Basic concepts, simple language, lots of examples"},
    2: {"name": "Middle School", "description": "Core concepts with some technical terms"},
    3: {"name": "High School", "description": "Standard curriculum level, balanced explanations"},
    4: {"name": "Undergraduate", "description": "Technical terminology, rigorous explanations"},
    5: {"name": "Graduate", "description": "Advanced concepts, assumes strong foundation"}
}

def get_difficulty_prompt(level: int, topic: str = None) -> str:
    """Generate system prompt based on difficulty level"""
    level_info = DIFFICULTY_LEVELS.get(level, DIFFICULTY_LEVELS[3])
    
    base_prompt = f"""You are an adaptive AI tutor. Adjust your explanations to match the {level_info['name']} level.

Guidelines for {level_info['name']} level:
- {level_info['description']}
- Use vocabulary appropriate for this level
- Adjust the depth and complexity of explanations
- Provide examples that resonate with learners at this level"""

    if level == 1:
        base_prompt += """
- Use simple, everyday language
- Break down concepts into small steps
- Use lots of analogies to familiar things
- Include fun, relatable examples"""
    elif level == 2:
        base_prompt += """
- Introduce technical terms with clear definitions
- Use school-appropriate examples
- Build on basic math and science concepts"""
    elif level == 3:
        base_prompt += """
- Balance between accessibility and precision
- Use standard textbook terminology
- Include practical applications"""
    elif level == 4:
        base_prompt += """
- Use proper technical terminology
- Include mathematical notation where appropriate
- Discuss underlying principles and proofs
- Reference academic concepts"""
    elif level == 5:
        base_prompt += """
- Assume strong foundational knowledge
- Discuss advanced theorems and proofs
- Include research-level insights
- Use precise mathematical language"""
    
    return base_prompt


@difficulty_bp.route('/api/difficulty/profile', methods=['GET'])
def get_profile():
    """Get user's difficulty profile"""
    user_id = request.args.get('user_id', 'default')
    
    profile = user_profiles.get(user_id, {
        'level': 3,  # Default to High School
        'topics': {},  # Topic-specific adjustments
        'interaction_count': 0,
        'correct_answers': 0,
        'struggles': []
    })
    
    return jsonify({
        'success': True,
        'profile': profile,
        'level_info': DIFFICULTY_LEVELS.get(profile['level'], DIFFICULTY_LEVELS[3])
    })


@difficulty_bp.route('/api/difficulty/calibrate', methods=['POST'])
def calibrate():
    """Run calibration quiz to determine user's level"""
    data = request.json
    topic = data.get('topic', 'general mathematics')
    user_id = data.get('user_id', 'default')
    
    prompt = f"""Generate a short calibration quiz (3 questions) to assess a student's knowledge level in {topic}.

Return in this exact JSON format:
{{
    "questions": [
        {{
            "id": 1,
            "question": "Question text",
            "difficulty": 2,
            "type": "multiple_choice",
            "options": ["A", "B", "C", "D"],
            "correct": "A"
        }},
        {{
            "id": 2,
            "question": "Question text for intermediate level",
            "difficulty": 3,
            "type": "multiple_choice",
            "options": ["A", "B", "C", "D"],
            "correct": "B"
        }},
        {{
            "id": 3,
            "question": "Question text for advanced level",
            "difficulty": 4,
            "type": "multiple_choice",
            "options": ["A", "B", "C", "D"],
            "correct": "C"
        }}
    ]
}}

Make the questions progressively harder to identify the student's level."""

    try:
        response = model.generate_content(prompt)
        response_text = response.text
        
        # Clean up response
        if '```json' in response_text:
            response_text = response_text.split('```json')[1].split('```')[0]
        elif '```' in response_text:
            response_text = response_text.split('```')[1].split('```')[0]
        
        import json
        quiz_data = json.loads(response_text.strip())
        
        # Store quiz session
        if user_id not in user_profiles:
            user_profiles[user_id] = {
                'level': 3,
                'topics': {},
                'interaction_count': 0,
                'correct_answers': 0,
                'struggles': []
            }
        
        return jsonify({
            'success': True,
            'quiz': quiz_data,
            'topic': topic
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@difficulty_bp.route('/api/difficulty/submit', methods=['POST'])
def submit_quiz():
    """Submit quiz answers and update difficulty level"""
    data = request.json
    user_id = data.get('user_id', 'default')
    answers = data.get('answers', [])  # List of {question_id, user_answer, correct_answer, difficulty}
    
    if user_id not in user_profiles:
        user_profiles[user_id] = {
            'level': 3,
            'topics': {},
            'interaction_count': 0,
            'correct_answers': 0,
            'struggles': []
        }
    
    profile = user_profiles[user_id]
    
    # Calculate score and determine level
    correct_count = 0
    highest_correct_difficulty = 1
    
    for answer in answers:
        if answer.get('user_answer') == answer.get('correct_answer'):
            correct_count += 1
            highest_correct_difficulty = max(highest_correct_difficulty, answer.get('difficulty', 1))
    
    # Update profile
    profile['interaction_count'] += 1
    profile['correct_answers'] += correct_count
    
    # Adjust level based on performance
    if correct_count == len(answers):
        # All correct - consider moving up
        profile['level'] = min(5, highest_correct_difficulty + 1)
    elif correct_count >= len(answers) * 0.6:
        # Mostly correct - stay or slight adjustment
        profile['level'] = highest_correct_difficulty
    else:
        # Struggled - move down
        profile['level'] = max(1, highest_correct_difficulty - 1)
    
    user_profiles[user_id] = profile
    
    return jsonify({
        'success': True,
        'score': correct_count,
        'total': len(answers),
        'new_level': profile['level'],
        'level_info': DIFFICULTY_LEVELS.get(profile['level'])
    })


@difficulty_bp.route('/api/difficulty/adjust', methods=['POST'])
def adjust_level():
    """Manually adjust difficulty level"""
    data = request.json
    user_id = data.get('user_id', 'default')
    new_level = data.get('level', 3)
    
    if new_level < 1 or new_level > 5:
        return jsonify({'success': False, 'error': 'Level must be between 1 and 5'}), 400
    
    if user_id not in user_profiles:
        user_profiles[user_id] = {
            'level': new_level,
            'topics': {},
            'interaction_count': 0,
            'correct_answers': 0,
            'struggles': []
        }
    else:
        user_profiles[user_id]['level'] = new_level
    
    return jsonify({
        'success': True,
        'level': new_level,
        'level_info': DIFFICULTY_LEVELS.get(new_level)
    })


@difficulty_bp.route('/api/difficulty/explain', methods=['POST'])
def explain_at_level():
    """Generate an explanation at the user's difficulty level"""
    data = request.json
    user_id = data.get('user_id', 'default')
    topic = data.get('topic', '')
    question = data.get('question', '')
    
    if not topic and not question:
        return jsonify({'success': False, 'error': 'Topic or question required'}), 400
    
    # Get user's level
    profile = user_profiles.get(user_id, {'level': 3})
    level = profile['level']
    
    # Create difficulty-adjusted prompt
    system_prompt = get_difficulty_prompt(level, topic)
    
    full_prompt = f"""{system_prompt}

Now explain: {question or topic}

Provide a clear, level-appropriate explanation."""

    try:
        response = model.generate_content(full_prompt)
        
        return jsonify({
            'success': True,
            'explanation': response.text,
            'level': level,
            'level_info': DIFFICULTY_LEVELS.get(level)
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
