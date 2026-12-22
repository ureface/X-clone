import logging
import re

from app.core.config import settings

TOKEN_RE = re.compile(r"(token=)[^&\s\"]+")


class RedactTokens(logging.Filter):
    """Replace ?token=... in uvicorn request logs with ***."""

    def filter(self, record: logging.LogRecord) -> bool:
        if isinstance(record.args, tuple):
            record.args = tuple(
                TOKEN_RE.sub(r"\1***", arg) if isinstance(arg, str) else arg
                for arg in record.args
            )
        return True


def install_log_redaction() -> None:
    if settings.DEBUG:
        return
    for name in ("uvicorn.access", "uvicorn.error"):
        logging.getLogger(name).addFilter(RedactTokens())
