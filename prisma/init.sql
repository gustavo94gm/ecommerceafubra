-- Cria as extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Aplica as migrações do Prisma
\i '/docker-entrypoint-initdb.d/migrations/20241128140513_init/migration.sql'