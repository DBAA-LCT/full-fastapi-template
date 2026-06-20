import logging
from contextlib import asynccontextmanager

import sentry_sdk
from alembic import command
from alembic.config import Config
from fastapi import FastAPI
from fastapi.routing import APIRoute
from sqlmodel import Session
from starlette.middleware.cors import CORSMiddleware

from app.api.main import api_router
from app.core.config import settings
from app.core.db import engine, init_db

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def custom_generate_unique_id(route: APIRoute) -> str:
    return f"{route.tags[0]}-{route.name}"


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Startup: auto-run database migrations and seed initial data.
    Equivalent to Spring Boot + Flyway auto-migration.
    """
    # 1. Wait for database to be ready
    from tenacity import (
        after_log,
        before_log,
        retry,
        stop_after_attempt,
        wait_fixed,
    )
    from sqlalchemy import Engine
    from sqlmodel import select

    @retry(
        stop=stop_after_attempt(60 * 5),  # 5 minutes max
        wait=wait_fixed(1),
        before=before_log(logger, logging.INFO),
        after=after_log(logger, logging.WARN),
    )
    def wait_for_db(db_engine: Engine) -> None:
        with Session(db_engine) as session:
            session.exec(select(1))

    logger.info("Waiting for database to be ready...")
    wait_for_db(engine)
    logger.info("Database is ready")

    # 2. Run Alembic migrations (like Flyway)
    logger.info("Running database migrations...")
    alembic_cfg = Config("alembic.ini")
    command.upgrade(alembic_cfg, "head")
    logger.info("Database migrations completed")

    # 3. Seed initial data (first superuser)
    logger.info("Seeding initial data...")
    with Session(engine) as session:
        init_db(session)
    logger.info("Initial data seeded")

    yield  # Application runs here

    # Shutdown logic (if needed)


if settings.SENTRY_DSN and settings.ENVIRONMENT != "local":
    sentry_sdk.init(dsn=str(settings.SENTRY_DSN), enable_tracing=True)

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    generate_unique_id_function=custom_generate_unique_id,
    lifespan=lifespan,
)

# Set all CORS enabled origins
if settings.all_cors_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.all_cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

app.include_router(api_router, prefix=settings.API_V1_STR)
