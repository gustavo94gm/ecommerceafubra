# Certifique-se que o arquivo use LF (Unix) ao invés de CRLF (Windows)
#!/bin/sh
set -e

echo "Waiting for PostgreSQL to be ready..."
while ! nc -z db 5432; do
  sleep 1
done
echo "PostgreSQL is ready!"

echo "Starting the application..."
exec "$@"