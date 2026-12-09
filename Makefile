.PHONY: install dev frontend backend build lint ci migrate seed setup docker-up docker-down

install:
	npm ci
	npm --prefix backend ci

dev:
	npm run backend:dev

frontend:
	npm run dev

backend:
	npm --prefix backend run dev

build:
	npm run build

lint:
	npm run lint

ci: lint build
	node --check backend/src/index.js

migrate:
	npm --prefix backend run db:migrate

seed:
	npm --prefix backend run db:seed

setup:
	npm --prefix backend run db:setup

docker-up:
	docker compose up --build -d

docker-down:
	docker compose down
