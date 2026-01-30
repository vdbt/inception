_This project has been created as part of the 42 curriculum by vbuchin._

## Description

The goal of the project is create WordPress site 
designed as multi-container application with MariaDB as a storage, Nginx as a proxy server, using and _Docker compose_ to create and manage containers.

Diagram of application:

```mermaid
flowchart TB
    A("WWW") <-- 443 --> B{"Nginx"}
    B <-- 8000 --> C("WordPress")
	C <-- 6379 --> G[("Redis cache")]
    C <-- 3306 --> E[("MariaDB")]
    E <--> F["MariaDB volume"]
	I("Adminer") <--> E[("MariaDB")]
	A0("host") <-- 8080 --> I("Adminer")
	A0 <-- 9000 --> K("Portainer")
	K <--> L(["Docker"])
	A0 <-- 80 --> J("Static site")
	A0 <-- 22 --> H("Ftp server")
	H <---> D["WordPress Volume"]
    C <--> D
    style A stroke:#2962FF
	style A0 stroke:#3A62FF
    style B stroke:#00C853
    style C stroke:#2962FF
    style D stroke:#AA00FF
    style E stroke:#2962FF
    style F stroke:#AA00FF
	style G stroke:#FF0000
	style L stroke:#00AAAA
	style I stroke:#BBAA11
	style J stroke:#BBAA11
	style K stroke:#BBAA11
	style H stroke:#BBAA11
```
- Using _Docker_ adds security of components and allows isolate different parts of application and to make independent of the host system.

- Also it simplifies building, starting and stopping different components because of nature of _Docker_ system is lightweight virtualized environment (containers) and not like _virtual machines_ which have virtualized hardware layers.

- To secure credidentials the project uses docker compose _secrets_ feature for storing passwords separately of source code in special files defined in docker-compose file. These secrets should be added to project before building the containers.
- The _environment variables_ (saved in __.env__ file) contain only not protected parameters such as usernames, database name, port numbers.
- The network connections made available throught _Docker network_ feature defined in __docker-compose.yml__ file.
That allowes to use local hostnames for every container. And port 443 is accessible from _Host Network_.

- _Docker Volumes_ was used to add access to shared volume for containers. And _bind mounts_ (wordpress and mariadb) used for access to host system filesystem paths from containers.

## Instructions

The project requires installed docker and docker compose plugin.

### Docker installation

- Docker Engine can be installed using official [instructions](https://docs.docker.com/engine/install).
- For Linux Host OS installation can be done using shell script as explained [here](https://docs.docker.com/engine/install/ubuntu/#install-using-the-convenience-script).

## Usage:

Compilation:
```shell
make start
```

Starting containers:
```shell
make up
```

Stopping containers:
```shell
make down
```

Logs of running containers:
```shell
make logs
```

Cleaning:
```shell
make clean
```

> More information can be found in project documentation

## Resources

### Project documentation

User documentation: [_USER_DOC.md_](/USER_DOC.md)

Developer documentaion: [_DEV_DOC.md_](/DEV_DOC.md)

### Resources used
For the purpose of using most recent information presented on official sites and to make everything by hand and old school way, the help of AI was not used even for creation of documentation.
1. [Docker manuals](https://docs.docker.com/). _docs.docker.com_.
2. [How To Remove Docker Images, Containers, and Volumes](https://www.digitalocean.com/community/tutorials/how-to-remove-docker-images-containers-and-volumes#common-errors-and-debugging). _DigitalOcean.com_.
3. [Nginx official documentation](https://docs.nginx.com/). _docs.nginx.com_.
4. [Wordpress documentation](https://wordpress.com/). _wordpress.com_.
5. [Dockerizing MariaDB with Alpine Linux](https://community.hetzner.com/tutorials/dockerizing-mariadb-with-alpine-linux). _community.hetzner.com_.
6. [HTTP: Hypertext Transfer Protocol](https://developer.mozilla.org/en-US/docs/Web/HTTP). _developer.mozilla.org_.
7. [Installing and Using MariaDB via Docker](https://mariadb.com/docs/server/server-management/automated-mariadb-deployment-and-administration/docker-and-mariadb/installing-and-using-mariadb-via-docker). _mariadb.com_.
8. [How To Install WordPress With Docker Compose](https://www.digitalocean.com/community/tutorials/how-to-install-wordpress-with-docker-compose). _digitalocean.com_.
9. [How to Install WordPress on Alpine Linux Latest](https://ipv6.rs/tutorial/Alpine_Linux_Latest/WordPress/). _ipv6.rs/tutorial_.
10. [A MariaDB Primer Guide](https://mariadb.com/docs/server/mariadb-quickstart-guides/mariadb-usage-guide). _mariadb.com_.
11. [WP-CLI command-line interface for WordPress](https://wp-cli.org/). _wp-cli.org_.
12. [How to Manage WordPress in CLI with wp-cli](https://kb.n0c.com/en/knowledge-base/managing-wordpress-in-cli-with-wp-cli/). _kb.n0c.com_.

## Features/Design

- TLS support, including self-signed certificates.
- Containers are based on lightweight images of Alpine Linux 3.22.
- For every service used _Dockerfile_ and configuration shell scripts (except for nginx container).
- Environment variables saved (except passwords) configured in ___.env___ file.
- DB and Wordpress user and administrator passwords should be saved in corresponded files in _secrets_ folder.
- Supported custom HTTP error messages.
- Containers management defined by receipts in _Makefile_.
- Each container local timezone defined in _Dockerfile_.

## Technical choices

- Version for Alpine Linux images 3.22 pre-latest release.
- Latest version of MariaDB.
- To minimized layers added to image during build, commands in Dockerfiles are groupped, instead of `wget` or `curl -O` command ADD used.
- Used recommended exec format for _ENTRYPOINT_.
- In configuration scripts for MariaDB used recommended MariaDB commands.