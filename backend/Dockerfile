# Use Python 3.11 slim image for smaller size
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements file
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Expose port (Cloud Run will set the PORT environment variable)
ENV PORT=8080

# Health check - uses /api/health endpoint (matches render.yaml)
# Uses curl instead of Python for better health check performance
# PORT is set via ENV above, so we can reference it directly
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD curl -f http://localhost:$PORT/api/health || exit 1

# Run the application
# Cloud Run sets the PORT environment variable
CMD uvicorn server:app --host 0.0.0.0 --port ${PORT:-8080}
