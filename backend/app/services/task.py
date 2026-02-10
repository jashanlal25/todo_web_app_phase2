import uuid
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlmodel import Session, select

from app.models.task import Task
from app.schemas.task import TaskCreate, TaskUpdate


def list_tasks(session: Session, user_id: str) -> list[Task]:
    statement = (
        select(Task)
        .where(Task.user_id == user_id)
        .order_by(Task.created_at.desc())
    )
    return list(session.exec(statement).all())


def get_task(session: Session, user_id: str, task_id: uuid.UUID) -> Task:
    statement = select(Task).where(
        Task.id == task_id, Task.user_id == user_id
    )
    task = session.exec(statement).first()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )
    return task


def create_task(session: Session, user_id: str, data: TaskCreate) -> Task:
    task = Task(
        user_id=user_id,
        title=data.title,
        description=data.description,
    )
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


def update_task(
    session: Session, user_id: str, task_id: uuid.UUID, data: TaskUpdate
) -> Task:
    task = get_task(session, user_id, task_id)
    task.title = data.title
    task.description = data.description
    task.updated_at = datetime.now(timezone.utc)
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


def toggle_task(
    session: Session, user_id: str, task_id: uuid.UUID
) -> Task:
    task = get_task(session, user_id, task_id)
    task.is_completed = not task.is_completed
    task.updated_at = datetime.now(timezone.utc)
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


def delete_task(
    session: Session, user_id: str, task_id: uuid.UUID
) -> None:
    task = get_task(session, user_id, task_id)
    session.delete(task)
    session.commit()
