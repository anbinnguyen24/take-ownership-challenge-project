from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from .db import IMAGES_DIR, init_db
from .routes import router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Take Ownership", lifespan=lifespan)
app.include_router(router)
app.mount("/images", StaticFiles(directory=IMAGES_DIR), name="images")
