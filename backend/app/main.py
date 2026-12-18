
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.database import Base, engine
from backend.app.models.usuario import Usuario
from backend.app.models.pergunta import Pergunta
from backend.app.models.alternativa import Alternativa
from backend.app.models.tentativa import Tentativa
from backend.app.models.progresso import Progresso
from backend.app.models.resposta_tentativa import RespostaTentativa

from backend.routers import usuarios
from backend.routers import tentativas
from backend.routers import progresso
from backend.routers import perguntas


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Atlas — História do Brasil",
    description="API da plataforma educacional Atlas.",
    version="1.0.0"
)


# ORIGENS AUTORIZADAS
origens_permitidas = [
    "http://127.0.0.1:5500",
    "http://localhost:5500"
]

# Endereço do frontend hospedado
frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    origens_permitidas.append(frontend_url.rstrip("/"))


app.add_middleware(
    CORSMiddleware,
    allow_origins=origens_permitidas,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ROTAS DA API
app.include_router(usuarios.router)
app.include_router(tentativas.router)
app.include_router(progresso.router)
app.include_router(perguntas.router)


@app.get("/")
def inicio():
    return {
        "mensagem": "Bem-vindo à API do Atlas!",
        "status": "online"
    }
