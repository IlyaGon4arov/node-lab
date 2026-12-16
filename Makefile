GIT_SHA := $(shell git rev-parse --short HEAD)
URL ?= http://localhost:3000

help:
	@echo "make run      - запустити"
	@echo "make smoke    - запустити smoke-тести"
	@echo "make version  - показати git-ssh: і локальний і запущений"

run:
	pnpm run build
	GIT_SHA=$(GIT_SHA) pnpm run start:prod

smoke:
	pnpm run test:smoke

version:
	@echo "local:   $(GIT_SHA)"
	@echo "running: $$(curl -s $(URL)/version)"