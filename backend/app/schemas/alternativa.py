from pydantic import BaseModel, Field


class AlternativaBase(BaseModel):
    texto: str = Field(min_length=1, max_length=500)
    correta: bool = False


class AlternativaCriacao(AlternativaBase):
    pass


class AlternativaResposta(AlternativaBase):
    id: int
    pergunta_id: int

    model_config = {
        "from_attributes": True



    }


class AlternativaPublica(BaseModel):
    id: int
    texto: str

    model_config = {
        "from_attributes": True
    }
