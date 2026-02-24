from typing import List
from datetime import datetime
from sqlalchemy.orm import Session
from app.schemas.user import UserResponse
from app.models.comment import Comment


def create_comment(db: Session, content: str, author_id: int, post_id: int) -> Comment:
    comment = Comment(content=content, author_id=author_id, post_id=post_id)
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment


def get_comments_by_post(db: Session, post_id: int) -> List[Comment]:
    return db.query(Comment).filter(Comment.post_id == post_id).all()

def get_comments_by_user(db: Session, user_id: int) -> List[Comment]:
    return db.query(Comment).filter(Comment.author_id == user_id).all()

def delete_comment(db: Session, comment_id: int, user_id: int) ->bool:
    db_comment = db.query(Comment).filter(
        Comment.id == comment_id,
        Comment.author_id == user_id
    ).first()

    if not db_comment:
        return False

    db.delete(db_comment)
    db.commit()
    return True
