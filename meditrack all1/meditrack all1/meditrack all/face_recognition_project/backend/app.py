from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import uuid
import os
import pyodbc
import json

app = Flask(__name__)
CORS(app)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

DB_CONFIG = {
    "server": ".",
    "database": "CareConnect",
    "driver": "ODBC Driver 17 for SQL Server",
}


def get_connection():
    conn_str = (
        f"DRIVER={{{DB_CONFIG['driver']}}};"
        f"SERVER={DB_CONFIG['server']};"
        f"DATABASE={DB_CONFIG['database']};"
        "Trusted_Connection=yes;"
    )
    return pyodbc.connect(conn_str)


def get_embedding(image_path):
    from deepface import DeepFace

    result = DeepFace.represent(
        img_path=image_path,
        model_name="Facenet",
        enforce_detection=False
    )
    return result[0]["embedding"]


def _save_temp_image(file_obj, prefix):
    temp_path = f"{UPLOAD_DIR}/{prefix}_{uuid.uuid4().hex}.jpg"
    file_obj.save(temp_path)
    return temp_path


@app.get("/")
def home():
    return jsonify({"status": "ok", "message": "Face Recognition API is running"})


@app.get("/health")
def health():
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM Employees")
        count = cursor.fetchone()[0]
        conn.close()
        return jsonify({"status": "ok", "employees_count": count})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


@app.post("/enroll")
def enroll():
    try:
        file = request.files.get("image")
        employee_id = request.form.get("id")

        if not file:
            return jsonify({"status": "error", "message": "No image uploaded"}), 400
        if not employee_id:
            return jsonify({"status": "error", "message": "Employee id is required"}), 400

        temp_path = _save_temp_image(file, "enroll")
        embedding = get_embedding(temp_path)
        embedding_json = json.dumps(embedding)
        os.remove(temp_path)

        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT Id, FullName FROM Employees WHERE Id = ?", int(employee_id))
        row = cursor.fetchone()
        if not row:
            conn.close()
            return jsonify({"status": "not_found", "message": "Employee not found"}), 404

        cursor.execute(
            "UPDATE Employees SET FaceEmbedding = ? WHERE Id = ?",
            embedding_json,
            int(employee_id)
        )
        conn.commit()
        conn.close()

        return jsonify({
            "status": "success",
            "message": "Face enrolled successfully",
            "employeeId": int(employee_id),
            "name": row[1]
        })
    except Exception as e:
        return jsonify({"status": "error", "message": f"Server error during enrollment: {str(e)}"}), 500


@app.post("/verify")
def verify():
    try:
        file = request.files.get("image")
        employee_id = request.form.get("id")

        if not file:
            return jsonify({"status": "error", "message": "No image uploaded"}), 400
        if not employee_id:
            return jsonify({"status": "error", "message": "Employee id is required"}), 400

        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT Id, FullName, FaceEmbedding FROM Employees WHERE Id = ?",
            int(employee_id)
        )
        row = cursor.fetchone()
        conn.close()

        if not row:
            return jsonify({"status": "not_found", "message": "Employee not found"}), 404
        if not row[2]:
            return jsonify({"status": "error", "message": "No face enrolled for this employee"}), 400

        stored_embedding = np.array(json.loads(row[2]))
        temp_path = _save_temp_image(file, "verify")
        live_embedding = np.array(get_embedding(temp_path))
        os.remove(temp_path)

        distance = float(np.linalg.norm(stored_embedding - live_embedding))
        threshold = 10.0

        if distance < threshold:
            return jsonify({
                "status": "success",
                "message": f"Face matched - Welcome {row[1]}!",
                "id": row[0],
                "name": row[1],
                "distance": round(distance, 4)
            })

        return jsonify({
            "status": "failed",
            "message": "Face not matched",
            "distance": round(distance, 4)
        }), 401
    except Exception as e:
        return jsonify({"status": "error", "message": f"Server error during verification: {str(e)}"}), 500


if __name__ == "__main__":
    app.run(debug=True, use_reloader=False, port=5000)
