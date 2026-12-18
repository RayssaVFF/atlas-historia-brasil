
import os
from datetime import datetime, timedelta, timezone

import jwt
from dotenv import load_dotenv


# Carrega as variáveis do arquivo .env
load_dotenv()

SECRET_KEY = os.getenv("JWT_SECRET_KEY")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30


if not SECRET_KEY:
    raise RuntimeError(
        "JWT_SECRET_KEY não configurada no arquivo .env."
    )


def criar_token_acesso(
    dados: dict,
    expires_delta: timedelta | None = None
) -> str:

    dados_token = dados.copy()

    expiracao = datetime.now(timezone.utc) + (
        expires_delta
        if expires_delta
        else timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    dados_token.update({"exp": expiracao})

    token = jwt.encode(
        dados_token,
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    return token
