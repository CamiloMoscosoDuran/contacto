# Gestor de Contactos con AWS RDS

Aplicación Flask para gestionar contactos usando una base de datos AWS RDS (PostgreSQL/MySQL).

## 🚀 Configuración

### 1. Instalación de dependencias

```bash
pip install -r requirements.txt
```

### 2. Configuración de AWS RDS

1. **Crear una instancia RDS en AWS**:
   - Ve a AWS RDS Console
   - Crea una nueva instancia de base de datos (PostgreSQL o MySQL)
   - Configura el security group para permitir conexiones

2. **Configurar la aplicación**:
   
   Edita el archivo `app.py` líneas 14-19 con tus datos reales de AWS RDS:
   
   ```python
   # Configuración de la base de datos AWS RDS
   DB_HOST = 'mydb.c123456789.us-east-1.rds.amazonaws.com'  # Tu endpoint RDS
   DB_PORT = '5432'  # 5432 para PostgreSQL, 3306 para MySQL
   DB_NAME = 'contactos_db'  # Nombre de tu base de datos
   DB_USER = 'admin'  # Tu usuario de RDS
   DB_PASSWORD = 'mi-password-seguro'  # Tu contraseña de RDS
   ```

   **⚠️ Importante**: También cambia la `SECRET_KEY` en la línea 13 por una clave segura única.

### 3. Configuración de Tailwind CSS

```bash
# Instalar Tailwind CLI (si no lo tienes)
npm install -D @tailwindcss/cli

# Compilar CSS (mantener ejecutándose durante desarrollo)
npx @tailwindcss/cli -i ./static/css/input.css -o ./static/css/output.css --watch
```

## 🗄️ Estructura de Base de Datos

La aplicación creará automáticamente la siguiente tabla:

```sql
CREATE TABLE contacts (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🏃‍♂️ Ejecutar la aplicación

```bash
python app.py
```

La aplicación estará disponible en: `http://localhost:5000`

## 📡 API Endpoints

- `GET /` - Página principal
- `GET /api/contacts` - Obtener todos los contactos
- `POST /api/contacts` - Crear un nuevo contacto
- `DELETE /api/contacts/<id>` - Eliminar un contacto
- `GET /api/health` - Verificar estado de la API

## 📁 Estructura del Proyecto

```
contacto/
├── app.py                    # Aplicación Flask principal (incluye configuración)
├── requirements.txt          # Dependencias Python
├── README.md               # Documentación
├── static/
│   ├── css/
│   │   ├── input.css       # CSS de entrada para Tailwind
│   │   ├── output.css      # CSS compilado de Tailwind
│   │   └── styles.css      # Estilos personalizados
│   └── js/
│       └── app.js          # JavaScript de la aplicación
└── templates/
    └── index.html          # Template principal
```

## 🔧 Configuración para Producción

### Configuraciones requeridas en app.py:

Edita las siguientes líneas en `app.py`:

- `DB_HOST`: Endpoint de tu instancia RDS (línea 15)
- `DB_PORT`: Puerto de la base de datos - 5432 para PostgreSQL, 3306 para MySQL (línea 16)
- `DB_NAME`: Nombre de la base de datos (línea 17)
- `DB_USER`: Usuario de la base de datos (línea 18)
- `DB_PASSWORD`: Contraseña de la base de datos (línea 19)
- `SECRET_KEY`: Clave secreta para Flask (línea 13)

### Security Groups de AWS:

Asegúrate de que tu instancia RDS permita conexiones desde tu aplicación:

```
Type: Custom TCP
Port: 5432 (o 3306 para MySQL)
Source: IP de tu servidor o 0.0.0.0/0 (solo para desarrollo)
```

## 🐛 Solución de problemas

1. **Error de conexión a RDS**:
   - Verifica que el endpoint y credenciales sean correctos
   - Confirma que el security group permita conexiones
   - Asegúrate de que la instancia RDS esté en estado "available"

2. **Error de instalación de psycopg2**:
   - En Windows: instala Visual C++ Build Tools
   - En Linux: `sudo apt-get install libpq-dev python3-dev`
   - En macOS: `brew install postgresql`

3. **Problemas con Tailwind**:
   - Verifica que Node.js esté instalado
   - Ejecuta `npm install -D @tailwindcss/cli`
   - Asegúrate de que `output.css` se genere correctamente