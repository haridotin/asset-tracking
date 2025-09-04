SHELL := /usr/bin/env bash

install:
	npm install

dev:
	npm run dev

start:
	npm start

prisma-generate:
	npm run prisma:generate

migrate:
	@if [ -z "$(name)" ]; then echo "Usage: make migrate name=your_migration_name"; exit 1; fi; \
	npx prisma migrate dev --name $(name)

migrate-deploy:
	npm run prisma:deploy

studio:
	npm run prisma:studio

lint:
	echo "No linter configured"

test:
	npm test

