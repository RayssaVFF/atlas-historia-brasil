
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.app.dependencies import get_db, get_current_user

from backend.app.models.usuario import Usuario
from backend.app.models.pergunta import Pergunta
from backend.app.models.alternativa import Alternativa
from backend.app.models.tentativa import Tentativa
from backend.app.models.resposta_tentativa import RespostaTentativa
from backend.app.models.progresso import Progresso

from backend.app.schemas.tentativa import (
    TentativaCriacao,
    TentativaResposta
)


router = APIRouter(prefix="/tentativas", tags=["Tentativas"])


# CONSULTAR HISTÓRICO DE TENTATIVAS

@router.get(
    "/",
    response_model=list[TentativaResposta]
)
def consultar_tentativas(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    tentativas = db.query(Tentativa).filter(
        Tentativa.usuario_id == usuario.id
    ).order_by(
        Tentativa.data_realizacao.desc()
    ).all()

    return tentativas


# REGISTRAR NOVA TENTATIVA

@router.post(
    "/",
    response_model=TentativaResposta,
    status_code=status.HTTP_201_CREATED
)
def registrar_tentativa(
    dados: TentativaCriacao,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    # Verifica se existem perguntas repetidas
    ids_perguntas = [resposta.pergunta_id for resposta in dados.respostas]

    if len(ids_perguntas) != len(set(ids_perguntas)):
        raise HTTPException(
            status_code=400,
            detail="A mesma pergunta não pode ser respondida mais de uma vez."
        )

    # Busca as perguntas no banco
    perguntas = db.query(Pergunta).filter(
        Pergunta.id.in_(ids_perguntas)
    ).all()

    if len(perguntas) != len(ids_perguntas):
        raise HTTPException(
            status_code=404,
            detail="Uma ou mais perguntas não foram encontradas."
        )

    # Confere se todas pertencem ao período informado
    for pergunta in perguntas:
        if pergunta.periodo != dados.periodo:
            raise HTTPException(
                status_code=400,
                detail="Uma das perguntas não pertence ao período informado."
            )

    # Calcula os resultados
    acertos = 0
    respostas_registradas = []

    for resposta in dados.respostas:
        correta = False

        if resposta.alternativa_id is not None:
            alternativa = db.query(Alternativa).filter(
                Alternativa.id == resposta.alternativa_id,
                Alternativa.pergunta_id == resposta.pergunta_id
            ).first()

            if alternativa is None:
                raise HTTPException(
                    status_code=400,
                    detail="Alternativa inválida para a pergunta informada."
                )

            correta = alternativa.correta

        if correta:
            acertos += 1

        respostas_registradas.append(
            RespostaTentativa(
                pergunta_id=resposta.pergunta_id,
                alternativa_id=resposta.alternativa_id,
                correta=correta
            )
        )

    total_perguntas = len(dados.respostas)

    pontuacao = round(
        (acertos / total_perguntas) * 100,
        2
    )

    # Cria a tentativa vinculada ao usuário autenticado
    tentativa = Tentativa(
        usuario_id=usuario.id,
        periodo=dados.periodo,
        pontuacao=pontuacao,
        total_perguntas=total_perguntas,
        acertos=acertos
    )

    db.add(tentativa)
    db.flush()

    # Vincula as respostas à tentativa
    for resposta in respostas_registradas:
        resposta.tentativa_id = tentativa.id
        db.add(resposta)

    # Busca ou cria o progresso do usuário naquele período
    progresso = db.query(Progresso).filter(
        Progresso.usuario_id == usuario.id,
        Progresso.periodo == dados.periodo
    ).first()

    if progresso is None:
        progresso = Progresso(
            usuario_id=usuario.id,
            periodo=dados.periodo,
            total_tentativas=0,
            total_questoes=0,
            total_acertos=0,
            aproveitamento=0.0
        )

        db.add(progresso)

    progresso.total_tentativas += 1
    progresso.total_questoes += total_perguntas
    progresso.total_acertos += acertos

    progresso.aproveitamento = round(
        (progresso.total_acertos / progresso.total_questoes) * 100,
        2
    )

    db.commit()
    db.refresh(tentativa)

    return tentativa
