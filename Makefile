GIT_SHA := $(shell git rev-parse --short HEAD)
URL ?= http://localhost:3000

help:
	@echo "make run      - запустити"
	@echo "make smoke    - запустити smoke-тести"
	@echo "make version  - показати git-sha: і локальний і запущений"

run:
	GIT_SHA=$(GIT_SHA) podman-compose up -d --build --no-cache
	pnpm run db:sync

smoke:
	pnpm run test:smoke

version:
	@echo "local:   $(GIT_SHA)"
	@echo "running: $$(curl -s $(URL)/version)"