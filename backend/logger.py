import logging

def setup_logger(name="Ai_Tour_Guide"):
    logger = logging.getLogger(name)
    logger.setLevel(logging.DEBUG)

    # Create console handler
    ch = logging.StreamHandler()
    ch.setLevel(logging.DEBUG)

    # Create formatter and add it to the handlers
    formatter = logging.Formatter('[%(asctime)s] --- [%(levelname)s] --- [%(message)s]')
    ch.setFormatter(formatter)

    # Add the handlers to the logger and prevent adding duplicate handlers
    if not logger.hasHandlers():
        logger.addHandler(ch)

    return logger


logger = setup_logger()

# Testing the logger format
logger.info("Logger initialized for Ai_Tour_Guide")