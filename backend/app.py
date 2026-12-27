from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import random
import sqlite3
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)

# JLPT Dataset (sample from Kaggle dataset structure)
JLPT_DATA = {
    "N5": [
        {"word": "こんにちは", "reading": "konnichiwa", "meaning": "hello", "pos": "expression", "frequency": 100},
        {"word": "ありがとう", "reading": "arigatou", "meaning": "thank you", "pos": "expression", "frequency": 100},
        {"word": "すみません", "reading": "sumimasen", "meaning": "excuse me, sorry", "pos": "expression", "frequency": 95},
        {"word": "はじめまして", "reading": "hajimemashite", "meaning": "nice to meet you", "pos": "expression", "frequency": 90},
        {"word": "わたし", "reading": "watashi", "meaning": "I, me", "pos": "pronoun", "frequency": 100},
        {"word": "あなた", "reading": "anata", "meaning": "you", "pos": "pronoun", "frequency": 95},
        {"word": "いち", "reading": "ichi", "meaning": "one", "pos": "number", "frequency": 100},
        {"word": "に", "reading": "ni", "meaning": "two", "pos": "number", "frequency": 100},
        {"word": "さん", "reading": "san", "meaning": "three", "pos": "number", "frequency": 100},
        {"word": "よん", "reading": "yon", "meaning": "four", "pos": "number", "frequency": 100},
        {"word": "ご", "reading": "go", "meaning": "five", "pos": "number", "frequency": 100},
        {"word": "たべる", "reading": "taberu", "meaning": "to eat", "pos": "verb", "frequency": 95},
        {"word": "のむ", "reading": "nomu", "meaning": "to drink", "pos": "verb", "frequency": 95},
        {"word": "いく", "reading": "iku", "meaning": "to go", "pos": "verb", "frequency": 95},
        {"word": "くる", "reading": "kuru", "meaning": "to come", "pos": "verb", "frequency": 95},
        {"word": "みる", "reading": "miru", "meaning": "to see, to watch", "pos": "verb", "frequency": 95},
        {"word": "おおきい", "reading": "ookii", "meaning": "big, large", "pos": "adjective", "frequency": 90},
        {"word": "ちいさい", "reading": "chiisai", "meaning": "small", "pos": "adjective", "frequency": 90},
        {"word": "いい", "reading": "ii", "meaning": "good", "pos": "adjective", "frequency": 100},
        {"word": "わるい", "reading": "warui", "meaning": "bad", "pos": "adjective", "frequency": 85},
        {"word": "がっこう", "reading": "gakkou", "meaning": "school", "pos": "noun", "frequency": 95},
        {"word": "いえ", "reading": "ie", "meaning": "house, home", "pos": "noun", "frequency": 95},
        {"word": "ほん", "reading": "hon", "meaning": "book", "pos": "noun", "frequency": 90},
        {"word": "みず", "reading": "mizu", "meaning": "water", "pos": "noun", "frequency": 95},
        {"word": "おちゃ", "reading": "ocha", "meaning": "tea", "pos": "noun", "frequency": 85},
    ],
    "N4": [
        {"word": "べんきょう", "reading": "benkyou", "meaning": "study", "pos": "noun", "frequency": 90},
        {"word": "しごと", "reading": "shigoto", "meaning": "work, job", "pos": "noun", "frequency": 95},
        {"word": "ともだち", "reading": "tomodachi", "meaning": "friend", "pos": "noun", "frequency": 90},
        {"word": "せんせい", "reading": "sensei", "meaning": "teacher", "pos": "noun", "frequency": 95},
        {"word": "がくせい", "reading": "gakusei", "meaning": "student", "pos": "noun", "frequency": 95},
        {"word": "でんしゃ", "reading": "densha", "meaning": "train", "pos": "noun", "frequency": 85},
        {"word": "くうこう", "reading": "kuukou", "meaning": "airport", "pos": "noun", "frequency": 80},
        {"word": "びょういん", "reading": "byouin", "meaning": "hospital", "pos": "noun", "frequency": 85},
        {"word": "ぎんこう", "reading": "ginkou", "meaning": "bank", "pos": "noun", "frequency": 80},
        {"word": "かいしゃ", "reading": "kaisha", "meaning": "company", "pos": "noun", "frequency": 85},
    ],
    "N3": [
        {"word": "けいけん", "reading": "keiken", "meaning": "experience", "pos": "noun", "frequency": 75},
        {"word": "しゃかい", "reading": "shakai", "meaning": "society", "pos": "noun", "frequency": 80},
        {"word": "せいじ", "reading": "seiji", "meaning": "politics", "pos": "noun", "frequency": 70},
        {"word": "けいざい", "reading": "keizai", "meaning": "economy", "pos": "noun", "frequency": 75},
        {"word": "ぶんか", "reading": "bunka", "meaning": "culture", "pos": "noun", "frequency": 80},
        {"word": "ぎじゅつ", "reading": "gijutsu", "meaning": "technology, skill", "pos": "noun", "frequency": 89},
        {"word": "せきにん", "reading": "sekinin", "meaning": "responsibility", "pos": "noun", "frequency": 83},
        {"word": "どりょく", "reading": "doryoku", "meaning": "effort, endeavor", "pos": "noun", "frequency": 85},
        {"word": "かいけつ", "reading": "kaiketsu", "meaning": "solution, resolution", "pos": "noun", "frequency": 84},
        {"word": "ひつよう", "reading": "hitsuyou", "meaning": "necessary, essential", "pos": "adjective", "frequency": 92},
    ],
    "N2": [
        {"word": "かんきょう", "reading": "kankyou", "meaning": "environment, surroundings", "pos": "noun", "frequency": 86},
        {"word": "こうりつ", "reading": "kouritsu", "meaning": "efficiency", "pos": "noun", "frequency": 83},
        {"word": "きぎょう", "reading": "kigyou", "meaning": "enterprise, corporation", "pos": "noun", "frequency": 85},
        {"word": "せいちょう", "reading": "seichou", "meaning": "growth, development", "pos": "noun", "frequency": 84},
        {"word": "ていあん", "reading": "teian", "meaning": "proposal, suggestion", "pos": "noun", "frequency": 82},
        {"word": "ぶんせき", "reading": "bunseki", "meaning": "analysis", "pos": "noun", "frequency": 84},
        {"word": "きょうりょく", "reading": "kyouryoku", "meaning": "cooperation, collaboration", "pos": "noun", "frequency": 85},
        {"word": "しゅうちゅう", "reading": "shuuchuu", "meaning": "concentration, focus", "pos": "noun", "frequency": 82},
    ],
    "N1": [
        {"word": "きぼ", "reading": "kibo", "meaning": "scale, scope", "pos": "noun", "frequency": 78},
        {"word": "いぎ", "reading": "igi", "meaning": "meaning, significance", "pos": "noun", "frequency": 76},
        {"word": "きわめて", "reading": "kiwamete", "meaning": "exceedingly, extremely", "pos": "adverb", "frequency": 75},
        {"word": "すいこう", "reading": "suikou", "meaning": "execution, accomplishment", "pos": "noun", "frequency": 72},
        {"word": "かくとく", "reading": "kakutoku", "meaning": "acquisition, obtaining", "pos": "noun", "frequency": 76},
        {"word": "とうごう", "reading": "tougou", "meaning": "integration, unification", "pos": "noun", "frequency": 77},
        {"word": "けんしょう", "reading": "kenshou", "meaning": "verification, inspection", "pos": "noun", "frequency": 79},
        {"word": "かくしん", "reading": "kakushin", "meaning": "innovation, reform", "pos": "noun", "frequency": 76},
    ]
}

# Initialize database
def init_db():
    conn = sqlite3.connect('jlpt_app.db')
    cursor = conn.cursor()
    
    # Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY,
            username TEXT UNIQUE,
            email TEXT,
            level TEXT DEFAULT 'N5',
            score INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Progress table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS progress (
            id INTEGER PRIMARY KEY,
            user_id INTEGER,
            word TEXT,
            level TEXT,
            correct_count INTEGER DEFAULT 0,
            total_attempts INTEGER DEFAULT 0,
            last_practiced DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    # Quiz sessions table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS quiz_sessions (
            id INTEGER PRIMARY KEY,
            user_id INTEGER,
            level TEXT,
            score INTEGER,
            total_questions INTEGER,
            accuracy REAL,
            duration INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    conn.commit()
    conn.close()

init_db()

@app.route('/api/vocabulary/<level>')
def get_vocabulary(level):
    """Get vocabulary for specific JLPT level"""
    level = level.upper()
    if level not in JLPT_DATA:
        return jsonify({"error": "Invalid level"}), 400
    
    words = JLPT_DATA[level]
    return jsonify({
        "level": level,
        "count": len(words),
        "words": words
    })

@app.route('/api/quiz/start', methods=['POST'])
def start_quiz():
    """Start a new quiz session"""
    data = request.json
    level = data.get('level', 'N5').upper()
    mode = data.get('mode', 'mixed')  # jp_to_en, en_to_jp, mixed
    count = data.get('count', 10)
    
    if level not in JLPT_DATA:
        return jsonify({"error": "Invalid level"}), 400
    
    # Get random words for quiz
    words = random.sample(JLPT_DATA[level], min(count, len(JLPT_DATA[level])))
    
    # Generate quiz questions
    questions = []
    for word in words:
        if mode == 'mixed':
            question_mode = random.choice(['jp_to_en', 'en_to_jp'])
        else:
            question_mode = mode
            
        if question_mode == 'jp_to_en':
            questions.append({
                "id": len(questions),
                "question": word["word"],
                "reading": word["reading"],
                "answer": word["meaning"],
                "mode": "jp_to_en",
                "options": generate_options(word["meaning"], level, "meaning")
            })
        else:
            questions.append({
                "id": len(questions),
                "question": word["meaning"],
                "answer": word["word"],
                "reading": word["reading"],
                "mode": "en_to_jp",
                "options": generate_options(word["word"], level, "word")
            })
    
    return jsonify({
        "quiz_id": f"quiz_{datetime.now().timestamp()}",
        "level": level,
        "mode": mode,
        "questions": questions,
        "total": len(questions)
    })

def generate_options(correct_answer, level, answer_type):
    """Generate multiple choice options"""
    options = [correct_answer]
    
    # Get other words from the same level
    other_words = [w for w in JLPT_DATA[level] if w[answer_type] != correct_answer]
    
    # Add 3 random wrong options
    wrong_options = random.sample(other_words, min(3, len(other_words)))
    for word in wrong_options:
        options.append(word[answer_type])
    
    # Shuffle options
    random.shuffle(options)
    return options

@app.route('/api/quiz/submit', methods=['POST'])
def submit_quiz():
    """Submit quiz answers and get results"""
    data = request.json
    quiz_id = data.get('quiz_id')
    answers = data.get('answers', [])
    
    # Calculate score
    correct = 0
    total = len(answers)
    
    for answer in answers:
        if answer.get('user_answer') == answer.get('correct_answer'):
            correct += 1
    
    accuracy = (correct / total * 100) if total > 0 else 0
    
    # Save to database (simplified - in real app, you'd associate with user)
    conn = sqlite3.connect('jlpt_app.db')
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO quiz_sessions (user_id, level, score, total_questions, accuracy)
        VALUES (?, ?, ?, ?, ?)
    ''', (1, data.get('level', 'N5'), correct, total, accuracy))
    conn.commit()
    conn.close()
    
    return jsonify({
        "quiz_id": quiz_id,
        "score": correct,
        "total": total,
        "accuracy": accuracy,
        "passed": accuracy >= 70,
        "message": get_result_message(accuracy)
    })

def get_result_message(accuracy):
    """Get encouraging message based on accuracy"""
    if accuracy >= 90:
        return "素晴らしい！(Subarashii!) Excellent work!"
    elif accuracy >= 80:
        return "とても良い！(Totemo ii!) Very good!"
    elif accuracy >= 70:
        return "良い！(Ii!) Good job!"
    elif accuracy >= 60:
        return "頑張って！(Ganbatte!) Keep trying!"
    else:
        return "もう一度！(Mou ichido!) Try again!"

@app.route('/api/stats')
def get_stats():
    """Get user statistics"""
    conn = sqlite3.connect('jlpt_app.db')
    cursor = conn.cursor()
    
    # Get recent quiz sessions
    cursor.execute('''
        SELECT level, AVG(accuracy), COUNT(*), MAX(created_at)
        FROM quiz_sessions 
        GROUP BY level
        ORDER BY MAX(created_at) DESC
    ''')
    
    level_stats = []
    for row in cursor.fetchall():
        level_stats.append({
            "level": row[0],
            "average_accuracy": round(row[1], 1),
            "quiz_count": row[2],
            "last_practiced": row[3]
        })
    
    # Get total stats
    cursor.execute('SELECT COUNT(*), AVG(accuracy) FROM quiz_sessions')
    total_row = cursor.fetchone()
    
    conn.close()
    
    return jsonify({
        "total_quizzes": total_row[0] or 0,
        "overall_accuracy": round(total_row[1] or 0, 1),
        "level_stats": level_stats,
        "vocabulary_counts": {level: len(words) for level, words in JLPT_DATA.items()}
    })

@app.route('/api/search')
def search_vocabulary():
    """Search vocabulary across all levels"""
    query = request.args.get('q', '').lower()
    if not query:
        return jsonify({"results": []})
    
    results = []
    for level, words in JLPT_DATA.items():
        for word in words:
            if (query in word['word'].lower() or 
                query in word['reading'].lower() or 
                query in word['meaning'].lower()):
                results.append({**word, "level": level})
    
    return jsonify({
        "query": query,
        "count": len(results),
        "results": results[:20]  # Limit to 20 results
    })

@app.route('/api/word/<word>')
def get_word_details(word):
    """Get detailed information about a specific word"""
    for level, words in JLPT_DATA.items():
        for w in words:
            if w['word'] == word:
                return jsonify({**w, "level": level})
    
    return jsonify({"error": "Word not found"}), 404

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    app.run(debug=False, host='0.0.0.0', port=port)