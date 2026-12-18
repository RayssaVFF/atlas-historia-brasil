
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from jwt.exceptions import InvalidTokenError

import jwt

from backend.app.database import SessionLocal
from backend.app.services.autenticacao import SECRET_KEY, ALGORITHM


# Esquema de autenticação Bearer
bearer_scheme = HTTPBearer(auto_error=False)


# Conexão com o banco de dados
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# Identificação do usuário autenticado
def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db)
):
    credenciais_invalidas = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Não foi possível validar as credenciais.",
        headers={"WWW-Authenticate": "Bearer"}
    )

    if credentials is None:
        raise credenciais_invalidas

    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        usuario_id = payload.get("sub")

        if usuario_id is None:
            raise credenciais_invalidas

        usuario_id = int(usuario_id)

    except (InvalidTokenError, ValueError, TypeError):
        raise credenciais_invalidas

    from backend.app.models.usuario import Usuario

    usuario = db.query(Usuario).filter(
        Usuario.id == usuario_id
    ).first()

    if usuario is None:
        raise credenciais_invalidas

    return usuario
