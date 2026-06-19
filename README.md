# 🦁 WildLens AI

> Visual Agent para detección y análisis de fauna silvestre usando **FiftyOne + YOLOv8 + Groq LLM**

![Stack](https://img.shields.io/badge/Python-3.14-blue?logo=python)
![FiftyOne](https://img.shields.io/badge/FiftyOne-1.17.0-orange)
![FastAPI](https://img.shields.io/badge/FastAPI-latest-green?logo=fastapi)
![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react)
![MongoDB](https://img.shields.io/badge/MongoDB-embedded-47A248?logo=mongodb)
![Groq](https://img.shields.io/badge/Groq-LLaMA%203.3-purple)

---

## ¿Qué es WildLens AI?

WildLens AI es un **Visual Agent** de análisis de imágenes de animales que combina tres tecnologías clave:

- **FiftyOne** — Framework de gestión y curación de datasets de visión por computadora (actúa como capa de orquestación sobre MongoDB)
- **YOLOv8** — Modelo de detección de objetos preentrenado (sin necesidad de entrenamiento propio)
- **Groq LLM (LLaMA 3.3 70B)** — Razona sobre las detecciones y genera análisis narrativo de la especie detectada

El usuario sube una foto de un animal → FiftyOne la procesa con YOLO → el LLM describe la especie, comportamiento y datos de conservación → todo visible en un dashboard React.

---

## Arquitectura del sistema

```
[React + Vite Frontend]
        ↓ HTTP / multipart
[FastAPI Backend — Python]
        ├── vision_service.py   →  FiftyOne + YOLOv8
        ├── llm_service.py      →  Groq API (LLaMA 3.3)
        └── dataset_service.py  →  CRUD de datasets
        ↓
[FiftyOne Dataset]
        ↓ almacena en
[MongoDB local (~/.fiftyone)]   ←  incluido en FiftyOne, sin configuración extra
```

---

## Stack tecnológico

| Capa | Tecnología | Rol |
|---|---|---|
| Frontend | React + Vite + TailwindCSS | UI del dashboard |
| Backend | FastAPI + Uvicorn | API REST async |
| Visión | FiftyOne 1.17 + YOLOv8 | Detección y gestión de datasets |
| LLM | Groq API (llama-3.3-70b-versatile) | Análisis narrativo |
| Base de datos | MongoDB (embebido en FiftyOne) | Persistencia de samples y detecciones |
| Comunicación | Axios + CORS | Frontend ↔ Backend |
| Entorno | Python 3.14 + venv | Aislamiento de dependencias |

---

## Estructura del proyecto

```
wildlens-ai/
├── backend/
│   ├── app/
│   │   ├── main.py                     # Entry point FastAPI + CORS + rutas
│   │   ├── core/
│   │   │   ├── config.py               # Settings desde .env (pydantic)
│   │   │   └── fiftyone_client.py      # Inicialización dataset + modelo YOLO
│   │   ├── api/
│   │   │   └── routes/
│   │   │       ├── images.py           # POST /upload, GET /gallery
│   │   │       ├── analysis.py         # GET /analysis/{id}
│   │   │       └── datasets.py         # Gestión de datasets FiftyOne
│   │   ├── services/
│   │   │   ├── vision_service.py       # FiftyOne + YOLO → detecciones
│   │   │   ├── llm_service.py          # Groq API → análisis narrativo
│   │   │   └── dataset_service.py      # CRUD samples en MongoDB/FiftyOne
│   │   └── models/
│   │       └── schemas.py              # Pydantic models (request/response)
│   ├── data/
│   │   ├── uploads/                    # Imágenes subidas por el usuario
│   │   └── datasets/                   # Datasets descargados del Zoo
│   ├── scripts/
│   │   └── seed_dataset.py             # Carga dataset de animales de prueba
│   ├── .env                            # Variables de entorno (no commitear)
│   ├── .env.example                    # Plantilla de variables
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx                # Upload + análisis en tiempo real
│   │   │   ├── Gallery.jsx             # Galería de todas las imágenes procesadas
│   │   │   └── Analysis.jsx            # Detalle de análisis individual
│   │   ├── components/
│   │   │   ├── gallery/
│   │   │   │   ├── ImageCard.jsx
│   │   │   │   └── ImageGrid.jsx
│   │   │   ├── analysis/
│   │   │   │   ├── LLMPanel.jsx        # Panel de respuesta del LLM
│   │   │   │   └── DetectionOverlay.jsx # Bounding boxes sobre la imagen
│   │   │   └── ui/
│   │   │       └── UploadZone.jsx      # Drag & drop de imágenes
│   │   ├── hooks/
│   │   │   └── useImageAnalysis.js     # Hook para estado del análisis
│   │   └── services/
│   │       └── api.js                  # Cliente Axios hacia FastAPI
│   ├── index.html
│   └── package.json
├── .gitignore
├── docker-compose.yml
└── README.md
```

---

## Instalación y configuración

### Prerequisitos

- Python 3.10+ (probado en 3.14)
- Node.js 18+
- Git
- Cuenta en [Groq Console](https://console.groq.com) para obtener API key (gratuita)

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/wildlens-ai.git
cd wildlens-ai
```

### 2. Configurar el backend

```bash
cd backend

# Crear y activar entorno virtual
python -m venv venv
source venv/bin/activate        # Linux/Mac
# venv\Scripts\activate         # Windows

# Instalar dependencias (versiones sin pin para compatibilidad con Python 3.14)
pip install -r requirements.txt

# Instalar PyTorch por separado
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
```

### 3. Variables de entorno

```bash
cp .env.example .env
# Editar .env con tu editor preferido
```

Contenido de `.env`:

```env
GROQ_API_KEY=tu_api_key_de_groq_aqui
UPLOAD_DIR=./data/uploads
DATASET_NAME=wildlens_dataset
HOST=0.0.0.0
PORT=8000
```

> Obtén tu API key gratuita en: https://console.groq.com/keys

### 4. Configurar el frontend

```bash
cd ../frontend
npm install
```

---

## Correr el proyecto

### Backend

```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API disponible en: `http://localhost:8000`
Documentación automática: `http://localhost:8000/docs`

### Frontend

```bash
cd frontend
npm run dev
```

UI disponible en: `http://localhost:5173`

### FiftyOne App (visualización nativa)

```bash
# En cualquier momento desde Python con el venv activo
cd backend && source venv/bin/activate
python -c "
import fiftyone as fo
dataset = fo.load_dataset('wildlens_dataset')
session = fo.launch_app(dataset)
input('Enter para cerrar...')
"
```

App nativa disponible en: `http://localhost:5151`

### Cargar dataset de prueba (animales reales)

```bash
cd backend
source venv/bin/activate
python scripts/seed_dataset.py
```

Descarga 50 imágenes de animales (perros, gatos, aves, caballos, elefantes) del dataset Open Images V7 directamente desde FiftyOne Zoo.

---

## Endpoints de la API

| Método | Endpoint | Descripción |
|---|---|---|
| `POST` | `/api/images/upload` | Sube imagen → corre YOLO → analiza con LLM |
| `GET` | `/api/images/gallery` | Lista todas las imágenes procesadas |
| `GET` | `/api/images/{id}` | Detalle de una imagen específica |
| `GET` | `/docs` | Swagger UI automático (FastAPI) |

### Ejemplo de respuesta `/api/images/upload`

```json
{
  "success": true,
  "vision": {
    "sample_id": "64a3f...",
    "filepath": "./data/uploads/uuid_foto.jpg",
    "detections": [
      { "label": "dog", "confidence": 0.947 },
      { "label": "person", "confidence": 0.823 }
    ],
    "total_objects": 2
  },
  "llm_analysis": "En la imagen se detectó un perro (Canis lupus familiaris) con alta confianza. Los perros son mamíferos domésticos de la familia Canidae...",
  "image_url": "/static/uuid_foto.jpg"
}
```

---

## Cómo funciona FiftyOne en este proyecto

FiftyOne actúa como el **sistema operativo de las imágenes**: recibe cada imagen, le aplica el modelo YOLO, y guarda el resultado como un `Sample` en MongoDB local. Esto permite:

- Persistencia automática de todas las detecciones
- Filtrado y búsqueda sobre el dataset (`dataset.filter_labels(...)`)
- Visualización nativa en la FiftyOne App (`localhost:5151`)
- Exportación a cualquier formato (COCO, YOLO, CSV...)

```
Imagen subida
    ↓
fo.Sample(filepath=...) — documento MongoDB
    ↓ se le agrega
fo.Detections(detections=[fo.Detection(label, confidence, bounding_box)])
    ↓ se guarda en
MongoDB (~/.fiftyone/var/lib/mongo/) — gestionado automáticamente por FiftyOne
```

El LLM **no ve la imagen directamente** — recibe el JSON de detecciones de YOLO y razona sobre él. Esto lo hace más rápido y económico (no consume tokens de imagen).

---

## ¿Por qué MongoDB y no SQL?

Cada imagen tiene un número variable de detecciones, metadata dinámica y campos que cambian según el modelo aplicado. En SQL necesitarías 4-5 tablas con JOINs. En MongoDB cada imagen es un documento flexible:

```json
{
  "_id": "ObjectId(...)",
  "filepath": "/data/uploads/elefante.jpg",
  "tags": ["wildlife", "analyzed"],
  "detections": {
    "detections": [
      { "label": "elephant", "confidence": 0.96, "bounding_box": [0.1, 0.2, 0.5, 0.4] }
    ]
  },
  "llm_analysis": "El elefante africano (Loxodonta africana) es...",
  "metadata": { "width": 1920, "height": 1080, "size_bytes": 245000 }
}
```

FiftyOne abstrae completamente el ODM (usa MongoEngine internamente), por lo que nunca escribes queries de MongoDB directamente.

---

## Conceptos clave (para el Hackathon)

| Término | Definición |
|---|---|
| **Dataset** | Colección de imágenes en FiftyOne = colección en MongoDB |
| **Sample** | Una imagen individual con todos sus campos y etiquetas |
| **Field** | Atributo de un Sample (detecciones, tags, metadata) |
| **View** | Subconjunto filtrado del dataset (no destruye el original) |
| **Zoo Model** | Modelo preentrenado listo para usar desde FiftyOne |
| **Brain** | Módulo para similaridad, duplicados y embeddings |
| **Plugin** | Extensión que agrega operadores nuevos |
| **MCP Server** | Puente entre un agente LLM y los operadores de FiftyOne |
| **Visual Agent** | LLM + MCP + Skills = agente autónomo sobre datos visuales |

---

## Diagrama de flujo

```
Usuario sube imagen (drag & drop)
        │
        ▼
React llama POST /api/images/upload
        │
        ▼
FastAPI guarda imagen en /data/uploads/
        │
        ▼
vision_service.py
  └── YOLOv8 detecta objetos
  └── fo.Sample() creado
  └── Detecciones guardadas en MongoDB
        │
        ▼
llm_service.py
  └── Detecciones → prompt para Groq
  └── LLaMA 3.3 70B genera análisis narrativo
        │
        ▼
FastAPI devuelve JSON completo
        │
        ▼
React muestra:
  ├── Imagen con preview
  ├── Lista de detecciones con confianza (FiftyOne/YOLO)
  └── Análisis narrativo del LLM (Groq)
```

---

## Dependencias principales

```
# backend/requirements.txt
fastapi
uvicorn[standard]
python-multipart
fiftyone                  # framework principal de visión
ultralytics               # YOLOv8
torch torchvision         # instalación separada
groq                      # cliente Groq API
motor                     # MongoDB async driver
pymongo
python-dotenv
aiofiles
httpx
```

```json
// frontend/package.json (dependencias clave)
{
  "react": "^18",
  "vite": "^5",
  "tailwindcss": "^3",
  "axios": "^1",
  "react-router-dom": "^6",
  "lucide-react": "latest"
}
```

---

## Posibles extensiones

- Agregar búsqueda por similaridad visual con `fiftyone.brain.compute_similarity()`
- Implementar el FiftyOne MCP Server para control por lenguaje natural
- Soporte para video (FiftyOne maneja video nativo)
- Detección de especies en peligro de extinción con dataset especializado
- Exportar dataset curado en formato COCO para entrenamiento futuro
- Deploy en Docker con `docker-compose up`

---

## Construido para

**Hackathon Visual Agents — Voxel51 x CampusLands**
Bucaramanga, Colombia — 19 de Junio, 2026

Edificio Zenith, Piso 6, Zona Franca, Anillo Vial

---

## Licencia

MIT — libre para usar, modificar y distribuir.
