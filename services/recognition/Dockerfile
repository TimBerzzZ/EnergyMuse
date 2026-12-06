FROM python:3.12-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8080

WORKDIR /app
COPY requirements.txt ./
# Use the CPU wheel so an ordinary CPU service does not carry CUDA libraries.
RUN python -m pip install --no-cache-dir --index-url https://download.pytorch.org/whl/cpu torch==2.15.0+cpu \
    && python -m pip install --no-cache-dir -r requirements.txt

COPY vendor/CubiCasa5k/ ./vendor/CubiCasa5k/
COPY models/model_best_val_loss_var.pkl models/SHA256SUMS ./models/
RUN cd models && sha256sum --check SHA256SUMS \
    && useradd --create-home --uid 10001 app
COPY plan_server.py ./

USER app
EXPOSE 8080
CMD ["python", "plan_server.py"]
