
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.dependencies import get_db, get_current_user
from backend.app.models.usuario import Usuario
from backend.app.models.progresso import Progresso
from backend.app.schemas.progresso import ProgressoResposta


router = APIRouter(
    prefix="/progresso",
    tags=["Progresso"]
)


@router.get(
    "/",
    response_model=list[ProgressoResposta]
)
def consultar_progresso(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    progressos = db.query(Progresso).filter(
        Progresso.usuario_id == usuario.id
    ).order_by(
        Progresso.periodo
    ).all()

    return progressos
