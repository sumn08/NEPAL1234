from flask import Flask, render_template, request, jsonify
import sqlite3
from pathlib import Path

app = Flask(__name__)
DB_PATH = Path(__file__).with_name("nepal1234.db")

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    schema = Path(__file__).with_name("database.sql").read_text(encoding="utf-8")
    with get_db() as conn:
        conn.executescript(schema)
        count = conn.execute("SELECT COUNT(*) FROM incidents").fetchone()[0]
        if count == 0:
            demo = [
                ("DEMO-001", "Biratnagar, Morang", "Police assistance",
                 "Illustrative assistance request", "Awaiting dispatch"),
                ("DEMO-002", "Kathmandu", "Road accident",
                 "Illustrative traffic incident", "Team assigned"),
                ("DEMO-003", "Pokhara, Kaski", "Medical emergency",
                 "Illustrative medical request", "Resolved"),
            ]
            conn.executemany(
                """INSERT INTO incidents
                   (caller_ref, location, category, description, status)
                   VALUES (?, ?, ?, ?, ?)""", demo
            )

@app.get("/")
def index():
    return render_template("index.html")

@app.get("/api/incidents")
def list_incidents():
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM incidents ORDER BY id DESC"
        ).fetchall()
    return jsonify([dict(row) for row in rows])

@app.post("/api/incidents")
def create_incident():
    data = request.get_json(silent=True) or {}
    required = ["caller_ref", "location", "category", "description"]
    if any(not str(data.get(key, "")).strip() for key in required):
        return jsonify({"error": "All fields are required."}), 400

    # This is a demonstration registry only. It does not contact responders.
    with get_db() as conn:
        cur = conn.execute(
            """INSERT INTO incidents
               (caller_ref, location, category, description, status)
               VALUES (?, ?, ?, ?, 'Awaiting dispatch')""",
            tuple(str(data[key]).strip() for key in required)
        )
        incident_id = cur.lastrowid
        row = conn.execute(
            "SELECT * FROM incidents WHERE id = ?", (incident_id,)
        ).fetchone()
    return jsonify(dict(row)), 201

@app.patch("/api/incidents/<int:incident_id>")
def update_incident(incident_id):
    data = request.get_json(silent=True) or {}
    allowed = {"Awaiting dispatch", "Team assigned", "En route", "Resolved"}
    status = data.get("status")
    if status not in allowed:
        return jsonify({"error": "Invalid status."}), 400

    with get_db() as conn:
        cur = conn.execute(
            "UPDATE incidents SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            (status, incident_id)
        )
        if cur.rowcount == 0:
            return jsonify({"error": "Incident not found."}), 404
        row = conn.execute(
            "SELECT * FROM incidents WHERE id = ?", (incident_id,)
        ).fetchone()
    return jsonify(dict(row))

if __name__ == "__main__":
    init_db()
    # Local development only. Do not expose this server to the public internet.
    app.run(debug=True, host="127.0.0.1", port=5000)
