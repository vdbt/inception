PROJECT_NAME = inception
DOCKER_COMPOSE = docker compose -f ./srcs/docker-compose.yml
DATA = /home/vbuchin/data

SRV = vbuchin.42.fr
PORT = ""

RST		= $(shell tput sgr0)
BOLD	= $(shell tput bold)
CYAN	= $(shell tput setaf 6)
GREEN	= $(shell tput setaf 2)
ORANGE	= $(shell tput setaf 208)
TITLE = $(BOLD)$(CYAN)Project $(PROJECT_NAME) $(RST)
SERVICE = $(ORANGE)wordpress$(RST)

SRV_URL = $(GREEN)https://$(SRV)$(PORT)/ $(RST)
define show_table =
	@printf "╭────────────────────────────────────────────╮\n"
	@printf "│ %-57s │\n" "${TITLE}"
	@printf "├────────────┬───────────────────────────────┤\n"
	@printf "│    service │ location                      │\n"
	@printf "├────────────┼───────────────────────────────┤\n"
	@printf "│ %27s │ %-40s │\n" "${SERVICE}" "${SRV_URL}"
	@printf "╰────────────┴───────────────────────────────╯\n"
endef

start:
	mkdir -p $(DATA)/wordpress
	mkdir -p $(DATA)/mariadb
	$(DOCKER_COMPOSE) up -d --build
	$(show_table)

up:
	$(DOCKER_COMPOSE) up -d
	$(show_table)

down:
	$(DOCKER_COMPOSE) down --timeout 1
	@echo "${GREEN}Shuting down containers completed.${RST}"

build:
	$(DOCKER_COMPOSE) build
	@echo "${GREEN}Build completed. ${RST}"

logs:
	$(DOCKER_COMPOSE) logs -f

restart: down start

restart-clean: down
	docker builder prune -af
#	$(DOCKER_COMPOSE) up -d --build --no-cache
	$(DOCKER_COMPOSE) up -d --build
#	$(DOCKER_COMPOSE) exec backend node migrate.js
	@echo "${GREEN}Fclean completed. ${RST}"

restart-static:
	$(DOCKER_COMPOSE) down -v static
	$(DOCKER_COMPOSE) up --build static

clean:
	$(DOCKER_COMPOSE) down -v --remove-orphans
	docker system prune -f
	@echo "${GREEN}Clean completed. ${RST}"

fclean: clean
	docker system prune --force --volumes --all
	rm -rf $(DATA)/wordpress
	rm -rf $(DATA)/mariadb
	@echo "${GREEN}Fclean completed. ${RST}"

full-clean:
	$(DOCKER_COMPOSE) down -v --remove-orphans
	docker volume prune -f
	docker system prune -a -f
	@echo "${GREEN}Full clean completed. ${RST}"

volumes-list:
	@echo "${GREEN}=== Docker Volumes ===${RST}"
	docker volume ls
	@echo "${GREEN}=== Project Volumes ===${RST}"
	docker volume ls | grep $(PROJECT_NAME) || echo "${GREEN}No project volumes found${RST}"

show_service:
	$(show_table)

.PHONY: start up down build logs restart restart-clean clean fclean full-clean volumes-list show_service
