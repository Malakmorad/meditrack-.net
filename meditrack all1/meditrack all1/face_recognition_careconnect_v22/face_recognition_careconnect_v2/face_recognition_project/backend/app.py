from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from deepface import DeepFace
import uuid
import os
import pyodbc
import json

app = Flask(__name__)
CORS(app)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# ========== SQL SERVER CONFIG ==========
DB_CONFIG = {
    "server":   ".",
    "database": "CareConnect",
    "driver":   "ODBC Driver 17 for SQL Server",
    "trusted_connection": "yes",
}

def get_connection():
    conn_str = (
        f"DRIVER={{{DB_CONFIG['driver']}}};"
        f"SERVER={DB_CONFIG['server']};"
        f"DATABASE={DB_CONFIG['database']};"
        f"Trusted_Connection=yes;"
    )
    return pyodbc.connect(conn_str)

# ========== EMBEDDING ==========
def get_embedding(image_path):
    result = DeepFace.represent(
        img_path=image_path,
        model_name="Facenet",
        enforce_detection=True
    )
    return result[0]["embedding"]

# ========== HOME ==========
@app.route("/")
def home():
    return "Face Recognition API is running — CareConnect DB"

# ========== 1. ENROLL ==========
# بتصور الموظف، بيتولد FaceId تلقائي، ويتحفظ في الداتا بيز
@app.route("/enroll", methods=["POST"])
def enroll():
    try:
        file = request.files.get("image")

        if not file:
            return jsonify({"status": "error", "message": "No image uploaded"})

        temp_path = f"{UPLOAD_DIR}/enroll_{uuid.uuid4().hex}.jpg"
        file.save(temp_path)
        embedding      = get_embedding(temp_path)
        embedding_json = json.dumps(embedding)
        os.remove(temp_path)

        # ولّد FaceId تلقائي
        face_id = "FACE-" + uuid.uuid4().hex[:8].upper()

        conn   = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO Employees (FullName, FaceId, FaceEmbedding, IsActive, IsAvailable)
            OUTPUT INSERTED.Id
            VALUES (?, ?, ?, 1, 1)
            """,
            "Unknown", face_id, embedding_json
        )
        row    = cursor.fetchone()
        new_id = row[0] if row else None
        conn.commit()
        conn.close()

        return jsonify({
            "status":  "success",
            "message": "✅ Face enrolled!",
            "face_id": face_id,
            "emp_id":  new_id
        })

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)})
# ========== 2. VERIFY ==========
# بتصور الموظف + تكتب FaceId — بيقارن الصورتين
@app.route("/verify", methods=["POST"])
def verify():
    try:
        face_id = request.form.get("face_id", "").strip()
        file    = request.files.get("image")

        if not file:
            return jsonify({"status": "error", "message": "No image uploaded"})
        if not face_id:
            return jsonify({"status": "error", "message": "Face ID is required"})

        conn   = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT Id, FullName, FaceEmbedding FROM Employees WHERE FaceId = ?",
            face_id
        )
        row = cursor.fetchone()
        conn.close()

        if not row:
            return jsonify({"status": "not_found", "message": f"Face ID '{face_id}' not found"})
        if not row[2]:
            return jsonify({"status": "error", "message": "No face enrolled for this employee"})

        stored_embedding = np.array(json.loads(row[2]))
        emp_name         = row[1]
        emp_id           = row[0]

        temp_path = f"{UPLOAD_DIR}/verify_{uuid.uuid4().hex}.jpg"
        file.save(temp_path)

        try:
            live_embedding = np.array(get_embedding(temp_path))
        except Exception:
            os.remove(temp_path)
            return jsonify({"status": "error", "message": "لم يتم اكتشاف وجه واضح في الصورة، حاول مرة أخرى"})

        os.remove(temp_path)

        distance = float(np.linalg.norm(stored_embedding - live_embedding))

        if distance < 0.4:
            return jsonify({
                "status":   "success",
                "message":  f"✅ Face matched — Welcome {emp_name}!",
                "name":     emp_name,
                "emp_id":   emp_id,
                "face_id":  face_id,
                "distance": round(distance, 4)
            })
        else:
            return jsonify({
                "status":   "failed",
                "message":  "❌ Face not matched",
                "distance": round(distance, 4)
            })

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)})

# ========== 3. GET ALL EMPLOYEES ==========
@app.route("/employees", methods=["GET"])
def employees():
    try:
        conn   = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT Id, FullName, Gender, ExperienceYears, Rating,
                   IsAvailable, IsActive, CreatedAt, FaceId,
                   CASE WHEN FaceEmbedding IS NOT NULL THEN 1 ELSE 0 END AS HasFace
            FROM Employees
            ORDER BY Id
            """
        )
        cols   = [desc[0] for desc in cursor.description]
        rows   = cursor.fetchall()
        conn.close()
        result = []
        for row in rows:
            result.append(dict(zip(cols, [
                str(v) if not isinstance(v, (int, float, bool, type(None))) else v
                for v in row
            ])))
        return jsonify(result)
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)})


# ========== 4. SEARCH EMPLOYEE BY NAME ==========
@app.route("/employees/search", methods=["GET"])
def search_employees():
    try:
        query  = request.args.get("q", "").strip()
        conn   = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT Id, FullName, IsAvailable, FaceId,
                   CASE WHEN FaceEmbedding IS NOT NULL THEN 1 ELSE 0 END AS HasFace
            FROM Employees
            WHERE FullName LIKE ?
            ORDER BY FullName
            """,
            f"%{query}%"
        )
        cols = [desc[0] for desc in cursor.description]
        rows = [dict(zip(cols, row)) for row in cursor.fetchall()]
        conn.close()
        return jsonify(rows)
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)})


# ========== 5. GET EMPLOYEE BY ID ==========
@app.route("/employees/<int:emp_id>", methods=["GET"])
def get_employee(emp_id):
    try:
        conn   = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT Id, FullName, Gender, ExperienceYears, Rating,
                   IsAvailable, FaceId,
                   CASE WHEN FaceEmbedding IS NOT NULL THEN 1 ELSE 0 END AS HasFace
            FROM Employees WHERE Id = ?
            """,
            emp_id
        )
        row = cursor.fetchone()
        conn.close()
        if not row:
            return jsonify({"status": "not_found"})
        cols = [desc[0] for desc in cursor.description]
        return jsonify(dict(zip(cols, row)))
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)})


# ========== 6. DB HEALTH CHECK ==========
@app.route("/health", methods=["GET"])
def health():
    try:
        conn   = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM Employees")
        count = cursor.fetchone()[0]
        conn.close()
        return jsonify({"status": "ok", "database": "CareConnect", "employees_count": count})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)})


# ========== RUN ==========
if __name__ == "__main__":
    app.run(debug=True, use_reloader=False, port=5000)
