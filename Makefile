.PHONY: help install dev build preview test format format-check lint vulncheck check clean

help:
	@echo "Verfügbare Befehle:"
	@echo "  make install      - Abhängigkeiten mit bun installieren"
	@echo "  make dev          - Dev-Server starten (im Netzwerk erreichbar)"
	@echo "  make build        - Produktionsbuild erstellen"
	@echo "  make preview      - Build lokal vorschauen"
	@echo "  make format       - Code formatieren (Biome)"
	@echo "  make format-check - Formatierung prüfen (Biome)"
	@echo "  make lint         - Code linten (Biome)"
	@echo "  make test         - Unit-Tests ausführen (Vitest)"
	@echo "  make vulncheck    - Sicherheitsprüfung (bun audit)"
	@echo "  make check        - format-check + lint + test + vulncheck"
	@echo "  make clean        - Build-Artefakte entfernen"

install:
	bun install

dev:
	bun run dev -- --host

build:
	bun run build

preview:
	bun run preview -- --host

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
	rm -rf dist
