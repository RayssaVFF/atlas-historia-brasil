
from datetime import datetime

from pydantic import BaseModel, Field, ConfigDict

from backend.app.schemas.resposta_tentativa import RespostaTentativaCriacao


class TentativaCriacao(BaseModel):
    periodo: str = Field(min_length=2, max_length=100)
    respostas: list[RespostaTentativaCriacao] = Field(min_length=1)


class TentativaResposta(BaseModel):
    id: int
    usuario_id: int
    periodo: str
    pontuacao: float
    total_perguntas: int
    acertos: int
    data_realizacao: datetime

    model_config = ConfigDict(from_attributes=True)
