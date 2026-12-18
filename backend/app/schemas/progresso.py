from pydantic import BaseModel, Field, ConfigDict


class ProgressoResposta(BaseModel):
    id: int
    usuario_id: int
    periodo: str
    total_tentativas: int
    total_questoes: int
    total_acertos: int
    aproveitamento: float

    model_config = ConfigDict(from_attributes=True)