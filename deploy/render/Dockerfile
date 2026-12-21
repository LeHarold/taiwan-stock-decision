FROM python:3.12-slim
WORKDIR /srv
COPY app ./app
COPY data ./data
COPY frontend ./frontend
ENV DATA_DIR=/srv/data FRONTEND_DIR=/srv/frontend TZ=Asia/Taipei
# Render injects PORT; server.py reads it.
CMD ["python3", "app/server.py"]
