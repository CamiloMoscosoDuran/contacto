from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
from datetime import datetime
from dotenv import load_dotenv
import os

# Cargar variables de entorno desde .env
load_dotenv()

app = Flask(__name__)
CORS(app)

# Configuración de BD desde variables de entorno
db_config = {
    "host": os.getenv("DB_HOST"),
    "user": os.getenv("DB_USER"),
    "password": os.getenv("DB_PASSWORD"),
    "database": os.getenv("DB_NAME")
}

# -------------------------------------
# Función conectarse a MySQL con manejo correcto
# -------------------------------------
def get_connection():
    try:
        return mysql.connector.connect(**db_config)
    except Error as e:
        print("Error de conexión:", e)
        return None

# -------------------------------------
# Página principal
# -------------------------------------
@app.route("/")
def index():
    return render_template("index.html")

# -------------------------------------
# API: Guardar contacto
# -------------------------------------
@app.route("/api/add_contact", methods=["POST"])
def add_contact():
    data = request.json
    full_name = data.get("fullName")
    email = data.get("email")
    phone = data.get("phone")

    conn = get_connection()
    if conn is None:
        return jsonify({"error": "No se pudo conectar a la base de datos."}), 500

    try:
        cursor = conn.cursor()
        sql = """
            INSERT INTO contacts (full_name, email, phone, created_at)
            VALUES (%s, %s, %s, NOW());
        """
        cursor.execute(sql, (full_name, email, phone))
        conn.commit()

        return jsonify({"message": "Contacto guardado correctamente"}), 200

    except Error as e:
        if "Duplicate entry" in str(e):
            return jsonify({"error": "El correo ya está registrado."}), 400
        
        return jsonify({"error": "Error al guardar el contacto."}), 500

    finally:
        if conn.is_connected():
            cursor.close()
            conn.close()

# -------------------------------------
# API: Obtener lista de contactos
# -------------------------------------
@app.route("/api/get_contacts", methods=["GET"])
def get_contacts():
    conn = get_connection()
    if conn is None:
        return jsonify({"error": "Error de conexión a la base de datos."}), 500

    try:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM contacts ORDER BY created_at DESC;")
        contacts = cursor.fetchall()

        return jsonify(contacts), 200

    except Error:
        return jsonify({"error": "Error al obtener datos."}), 500

    finally:
        if conn.is_connected():
            cursor.close()
            conn.close()

# -------------------------------------
# Ejecución local (en producción usarás Gunicorn + systemd)
# -------------------------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
