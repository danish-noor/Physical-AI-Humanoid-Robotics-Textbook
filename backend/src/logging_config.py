import logging
import sys
from datetime import datetime
from typing import Dict, Any


class CustomFormatter(logging.Formatter):
    """Custom formatter to add color and additional context to logs"""

    grey = "\x1b[38;20m"
    yellow = "\x1b[33;20m"
    red = "\x1b[31;20m"
    bold_red = "\x1b[31;1m"
    reset = "\x1b[0m"
    format = (
        "%(asctime)s - %(name)s - %(levelname)s - %(message)s (%(filename)s:%(lineno)d)"
    )

    FORMATS = {
        logging.DEBUG: grey + format + reset,
        logging.INFO: grey + format + reset,
        logging.WARNING: yellow + format + reset,
        logging.ERROR: red + format + reset,
        logging.CRITICAL: bold_red + format + reset,
    }

    def format(self, record):
        log_fmt = self.FORMATS.get(record.levelno)
        formatter = logging.Formatter(log_fmt)
        return formatter.format(record)


def setup_logging():
    """Set up logging configuration for the application"""

    # Create logger
    logger = logging.getLogger("textbook_generation")
    logger.setLevel(logging.INFO)

    # Create console handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(logging.INFO)

    # Create file handler
    file_handler = logging.FileHandler(f"textbook_generation_{datetime.now().strftime('%Y%m%d')}.log")
    file_handler.setLevel(logging.INFO)

    # Create formatters and add to handlers
    console_handler.setFormatter(CustomFormatter())
    file_handler.setFormatter(logging.Formatter(
        "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
    ))

    # Add handlers to logger
    logger.addHandler(console_handler)
    logger.addHandler(file_handler)

    return logger


# Initialize the logger
logger = setup_logging()


def log_exception(exc: Exception, context: str = ""):
    """Log exception with additional context"""
    logger.error(f"Exception in {context}: {str(exc)}", exc_info=True)


def log_info(message: str, extra: Dict[str, Any] = None):
    """Log info message with optional extra data"""
    if extra:
        message = f"{message} | Extra: {extra}"
    logger.info(message)


def log_error(message: str, extra: Dict[str, Any] = None):
    """Log error message with optional extra data"""
    if extra:
        message = f"{message} | Extra: {extra}"
    logger.error(message)