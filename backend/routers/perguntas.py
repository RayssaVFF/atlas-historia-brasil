
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session, selectinload

from backend.app.dependencies import get_db
from backend.app.models.pergunta import Pergunta
from backend.app.schemas.pergunta import PerguntaPublica
from backend.app.schemas.tentativa import TentativaCriacao
from backend.app.schemas.quiz import CorrecaoQuizResposta


router = APIRouter(
    prefix="/perguntas",
    tags=["Perguntas"]
)


@router.get(
    "/",
    response_model=list[PerguntaPublica]
)
def listar_perguntas(
    periodo: str | None = Query(default=None),
    dificuldade: str | None = Query(default=None),
    db: Session = Depends(get_db)
):
    consulta = db.query(Pergunta).options(
        selectinload(Pergunta.alternativas)
    )

    if periodo:
        consulta = consulta.filter(
            Pergunta.periodo == periodo
        )

    if dificuldade:
        consulta = consulta.filter(
            Pergunta.dificuldade == dificuldade
        )

    return consulta.order_by(Pergunta.id).all()


@router.post(
    "/corrigir",
    response_model=CorrecaoQuizResposta
)
def corrigir_quiz(
    dados: TentativaCriacao,
    db: Session = Depends(get_db)
):
    ids = [resposta.pergunta_id for resposta in dados.respostas]

    if len(ids) != len(set(ids)):
        raise HTTPException(
            status_code=400,
            detail="Existem questões duplicadas nas respostas."
        )

    questoes = db.query(Pergunta).options(
        selectinload(Pergunta.alternativas)
    ).filter(
        Pergunta.id.in_(ids),
        Pergunta.periodo == dados.periodo
    ).all()

    questoes_por_id = {
        questao.id: questao
        for questao in questoes
    }

    if len(questoes_por_id) != len(ids):
        raise HTTPException(
            status_code=400,
            detail="Uma ou mais questões não pertencem ao período informado."
        )

    resultados = []
    acertos = 0

    for resposta in dados.respostas:
        questao = questoes_por_id[resposta.pergunta_id]

        alternativa_correta = next(
            (a for a in questao.alternativas if a.correta),
            None
        )

        if alternativa_correta is None:
            raise HTTPException(
                status_code=500,
                detail="Questão sem alternativa correta cadastrada."
            )

        alternativa_selecionada = None

        if resposta.alternativa_id is not None:
            alternativa_selecionada = next(
                (
                    a for a in questao.alternativas
                    if a.id == resposta.alternativa_id
                ),
                None
            )

            if alternativa_selecionada is None:
                raise HTTPException(
                    status_code=400,
                    detail="Alternativa inválida para a questão informada."
                )

        correta = (
            alternativa_selecionada is not None
            and alternativa_selecionada.id == alternativa_correta.id
        )

        if correta:
            acertos += 1

        resultados.append({
            "pergunta_id": questao.id,
            "enunciado": questao.enunciado,
            "alternativa_selecionada_id": (
                alternativa_selecionada.id
                if alternativa_selecionada else None
            ),
            "alternativa_selecionada": (
                alternativa_selecionada.texto
                if alternativa_selecionada else None
            ),
            "alternativa_correta_id": alternativa_correta.id,
            "alternativa_correta": alternativa_correta.texto,
            "correta": correta,
            "explicacao": questao.explicacao,
            "referencia": questao.referencia
        })

    total = len(dados.respostas)

    pontuacao = round(
        (acertos / total) * 100,
        2
    )

    return {
        "periodo": dados.periodo,
        "total_perguntas": total,
        "acertos": acertos,
        "pontuacao": pontuacao,
        "resultados": resultados
    }
