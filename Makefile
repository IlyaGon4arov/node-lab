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
	until podman compose exec postgres-test pg_isready -q; do sleep 1; done
	pnpm run db:sync:test
	pnpm exec stryker run || (podman compose stop postgres-test && exit 1)
	podman compose stop postgres-test

version:
	@echo "local:   $(GIT_SHA)"
	@echo "running: $$(curl -s $(URL)/version | jq -r .sha)"