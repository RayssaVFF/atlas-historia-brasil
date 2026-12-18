from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.app.dependencies import get_db, get_current_user
from backend.app.models.usuario import Usuario
from backend.app.schemas.usuario import (
    UsuarioCriacao,
    UsuarioResposta,
    UsuarioLogin
)
from backend.app.services.seguranca import (
    gerar_hash_senha,
    verificar_senha
)
from backend.app.services.autenticacao import criar_token_acesso


router = APIRouter(prefix="/usuarios", tags=["Usuários"])


# CADASTRO DE USUÁRIO
@router.post(
    "/",
    response_model=UsuarioResposta,
    status_code=status.HTTP_201_CREATED
)
def cadastrar_usuario(
    dados: UsuarioCriacao,
    db: Session = Depends(get_db)
):
    usuario_existente = db.query(Usuario).filter(
        Usuario.email == dados.email
    ).first()

    if usuario_existente:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Este e-mail já está cadastrado."
        )

    novo_usuario = Usuario(
        nome=dados.nome,
        email=dados.email,
        senha_hash=gerar_hash_senha(dados.senha)
    )

    db.add(novo_usuario)
    db.commit()
    db.refresh(novo_usuario)

    return novo_usuario


# LOGIN DE USUÁRIO
@router.post("/login")
def login_usuario(
    dados: UsuarioLogin,
    db: Session = Depends(get_db)
):
    usuario = db.query(Usuario).filter(
        Usuario.email == dados.email
    ).first()

    if not usuario or not verificar_senha(
        dados.senha,
        usuario.senha_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="E-mail ou senha incorretos."
        )

    token = criar_token_acesso({
        "sub": str(usuario.id)
    })

    return {
        "mensagem": "Login realizado com sucesso!",
        "access_token": token,
        "token_type": "bearer",
        "usuario": UsuarioResposta.model_validate(usuario)
    }


# CONSULTA DO USUÁRIO AUTENTICADO
@router.get("/me", response_model=UsuarioResposta)
def usuario_atual(
    usuario: Usuario = Depends(get_current_user)
):
    return usuario