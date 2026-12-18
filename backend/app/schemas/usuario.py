from pydantic import BaseModel, EmailStr, Field


class UsuarioBase(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    email: EmailStr


class UsuarioCriacao(UsuarioBase):
    senha: str = Field(min_length=8, max_length=100)


class UsuarioResposta(UsuarioBase):
    id: int

    model_config = {
        "from_attributes": True
    }
class UsuarioLogin(BaseModel):
    email: EmailStr
    senha: str = Field(min_length=8, max_length=100)