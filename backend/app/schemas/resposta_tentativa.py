from pydantic import BaseModel, ConfigDict


class RespostaTentativaCriacao(BaseModel):
    pergunta_id: int
    alternativa_id: int | None = None


class RespostaTentativaResposta(BaseModel):
    id: int
    tentativa_id: int
    pergunta_id: int
    alternativa_id: int | None
    correta: bool

    model_config = ConfigDict(from_attributes=True)