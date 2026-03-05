from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.config import settings
from app.routers import auth, scanners, tools, watchlist, content, admin, ai, tokens
from app.services.cache import init_cache, close_cache


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup/shutdown lifecycle — init Redis, cleanup on exit."""
    await init_cache()
    yield
    await close_cache()


def create_app() -> FastAPI:
    app = FastAPI(
        title="Money Saarthi API",
        description="धन सारथी — F&O Trading Companion for Indian Stock Market",
        version="9.0.0",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.ALLOWED_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Mount routers
    app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
    app.include_router(scanners.router, prefix="/api/scanners", tags=["scanners"])
    app.include_router(tools.router, prefix="/api/tools", tags=["tools"])
    app.include_router(watchlist.router, prefix="/api/watchlist", tags=["watchlist"])
    app.include_router(content.router, prefix="/api/content", tags=["content"])
    app.include_router(ai.router, prefix="/api/ai", tags=["ai"])
    app.include_router(tokens.router, prefix="/api/tokens", tags=["tokens"])
    app.include_router(admin.router, prefix="/api/admin", tags=["admin"])

    @app.get("/api/health")
    async def health():
        return {"status": "ok", "version": "9.0.0", "service": "money-saarthi"}

    return app


app = create_app()
