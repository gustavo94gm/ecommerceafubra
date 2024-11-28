echo "Waiting for PostgreSQL to be ready..."
while ! nc -z db 5432; do
  sleep 1
done
echo "PostgreSQL is ready!"

npm install -g pnpm
pnpm install
pnpm prisma generate
pnpm prisma studio --port 5555 --host 0.0.0.0