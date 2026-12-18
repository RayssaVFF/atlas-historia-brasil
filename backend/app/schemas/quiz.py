
from pydantic import BaseModel


class ResultadoQuestao(BaseModel):
    pergunta_id: int
    enunciado: str
    alternativa_selecionada_id: int | None
    alternativa_selecionada: str | None
    alternativa_correta_id: int
    alternativa_correta: str
    correta: bool
    explicacao: str
    referencia: str | None


class CorrecaoQuizResposta(BaseModel):
    periodo: str
    total_perguntas: int
    acertos: int
    pontuacao: float
    resultados: list[ResultadoQuestao]
