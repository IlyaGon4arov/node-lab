GIT_SHA := $(shell git rev-parse --short HEAD)
URL ?= http://localhost:3000

help:
	@echo "make run      - запустити"
	@echo "make smoke    - запустити smoke-тести"
	@echo "make version  - показати git-sha: і локальний і запущений"

run:
	GIT_SHA=$(GIT_SHA) podman compose up -d --build --no-cache
	pnpm run db:sync

smoke:
	pnpm run test:smoke

run-test:
	podman compose up -d postgres-test
	until podman compose exec postgres-test pg_isready -q; do sleep 1; done
	pnpm run db:sync:test
	pnpm run test || (podman compose stop postgres-test && exit 1)
	podman compose stop postgres-test

run-mutation:
	podman compose up -d postgres-test
	until podman compose exec postgres-overload pg_isready -q -h localhost; do sleep 1; done
	pnpm run db:sync:test
	pnpm exec stryker run || (podman compose stop postgres-test && exit 1)
	podman compose stop postgres-test

version:
	@echo "local:   $(GIT_SHA)"
	@echo "running: $$(curl -s $(URL)/version | jq -r .sha)"

init-overload:
	podman compose up -d postgres-overload
	until podman compose exec postgres-overload pg_isready -q; do sleep 1; done
	pnpm run db:sync:overload
	podman compose exec -T postgres-overload psql -U user -d app < ./overload/seed.sql

load-overload:
	podman run --rm --network host -v ./overload:/scripts docker.io/grafana/k6 run /scripts/k6.ts

init-app-overload:
	pnpm run build
	env DATABASE_URL=postgresql://user:password@localhost:5436/app NODE_ENV=production node dist/main.js

profile-overload:
	pnpm run build
	env DATABASE_URL=postgresql://user:password@localhost:5436/app NODE_ENV=production node --cpu-prof --cpu-prof-dir=overload/profiles dist/main.js

indexes-overload:
	podman compose exec -T postgres-overload psql -U user -d app -v ON_ERROR_STOP=1 < indexes/indexes.sql
	podman compose exec postgres-overload psql -U user -d app -c "ANALYZE"

stop-overload:
	podman compose stop postgres-overload
