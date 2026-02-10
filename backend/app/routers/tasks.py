import uuid

from fastapi import APIRouter, Depends, status
from sqlmodel import Session

from app.database import get_session
from app.middleware.auth import get_current_user
from app.schemas.task import (
    TaskCreate,
    TaskListResponse,
    TaskResponse,
    TaskUpdate,
)
from app.services.task import (
    create_task,
    delete_task,
    get_task,
    list_tasks,
    toggle_task,
    update_task,
)

router = APIRouter(
    prefix="/api/v1/tasks",
    tags=["tasks"],
    dependencies=[Depends(get_current_user)],
)


@router.get("", response_model=TaskListResponse)
def read_tasks(
    session: Session = Depends(get_session),
    current_user: str = Depends(get_current_user),
):
    tasks = list_tasks(session, current_user)
    return TaskListResponse(tasks=tasks)


@router.get("/{task_id}", response_model=TaskResponse)
def read_task(
    task_id: uuid.UUID,
    session: Session = Depends(get_session),
    current_user: str = Depends(get_current_user),
):
    return get_task(session, current_user, task_id)


@router.post(
    "", response_model=TaskResponse, status_code=status.HTTP_201_CREATED
)
def create_new_task(
    data: TaskCreate,
    session: Session = Depends(get_session),
    current_user: str = Depends(get_current_user),
):
    return create_task(session, current_user, data)


@router.put("/{task_id}", response_model=TaskResponse)
def update_existing_task(
    task_id: uuid.UUID,
    data: TaskUpdate,
    session: Session = Depends(get_session),
    current_user: str = Depends(get_current_user),
):
    return update_task(session, current_user, task_id, data)


@router.patch("/{task_id}/toggle", response_model=TaskResponse)
def toggle_task_completion(
    task_id: uuid.UUID,
    session: Session = Depends(get_session),
    current_user: str = Depends(get_current_user),
):
    return toggle_task(session, current_user, task_id)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_task(
    task_id: uuid.UUID,
    session: Session = Depends(get_session),
    current_user: str = Depends(get_current_user),
):
    delete_task(session, current_user, task_id)
