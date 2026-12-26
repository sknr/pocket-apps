.PHONY: help install dev build preview preview-app test format format-check lint vulncheck check clean

APP ?= flipscore

help:
	@echo "Verfügbare Befehle:"
	@echo "  make install      - Abhängigkeiten für alle Workspaces installieren"
	@echo "  make dev          - Dev-Server starten (Standard: APP=flipscore)"
	@echo "  make build        - Portal + alle Mini-Apps nach dist/ bauen"
	@echo "  make preview      - Gebautes Portal + Apps lokal vorschauen (dist/)"
	@echo "  make preview-app  - Einzelne App lokal vorschauen (Standard: APP=flipscore)"
	@echo "  make format       - Code formatieren (Biome)"
	@echo "  make format-check - Formatierung prüfen (Biome)"
	@echo "  make lint         - Code linten (Biome)"
	@echo "  make test         - Unit-Tests aller Apps ausführen (Vitest)"
	@echo "  make vulncheck    - Sicherheitsprüfung (bun audit)"
	@echo "  make check        - format-check + lint + test + vulncheck"
	@echo "  make clean        - Build-Artefakte entfernen"

install:
	bun install

dev:
	bun run --cwd apps/$(APP) dev -- --host

build:
	bun run build

preview: build
	bun run vite preview --outDir dist --host

preview-app:
	bun run --cwd apps/$(APP) preview -- --host

format:
	bun run format

format-check:
	bun run format:check

lint:
	bun run lint

test:
	bun run test

vulncheck:
	bun run vulncheck

check: format-check lint test vulncheck

clean:
	rm -rf dist apps/*/dist
