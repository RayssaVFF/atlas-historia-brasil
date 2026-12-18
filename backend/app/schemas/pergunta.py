from pydantic import BaseModel, Field
from backend.app.schemas.alternativa import AlternativaPublica


class PerguntaBase(BaseModel):
    enunciado: str = Field(min_length=5)
    periodo: str = Field(min_length=2, max_length=100)
    dificuldade: str = Field(min_length=3, max_length=20)
    explicacao: str = Field(min_length=5)
    referencia: str | None = None


class PerguntaCriacao(PerguntaBase):
    pass


class PerguntaResposta(PerguntaBase):
    id: int

    model_config = {
        "from_attributes": True
    }

class PerguntaPublica(BaseModel):
    id: int
    enunciado: str
    periodo: str
    dificuldade: str
    alternativas: list[AlternativaPublica]

    model_config = {
        "from_attributes": True
    }