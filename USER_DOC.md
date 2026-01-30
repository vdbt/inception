# User documentation #
This document explains how end user can build and run the application and update data on site.

## Services ##
The application consists of main services:
- _Nginx_
- _WordPress_
- _MariaDB_

### Additional services ###
- _Adminer_ - web UI for database access
- _Ftp_ - server vsftp for updating WordPress files
- _Redis_ - caching server for WordPress 
- _Portainer_ - web UI for managing docker containers
- _Static_ - Simple static site written in go (game)

## Start project ##
Before starting the project the credentials should be presented inside secrets folder.

Build and start application using command in terminal :
```shell
make start
```

Start containers:
```shell
make up
```

Restarting containers:
```shell
make restart
```

## Stopping project ##

```shell
make down
```

## Access the website ##

[https://vbuchin.42.fr](https://vbuchin.42.fr)

## Administration panel ##

[https://vbuchin.42.fr/wp-admin](https://vbuchin.42.fr/wp-admin)


## Access to additional services ##

Additional services accessed from the host:
[http://localhost:8080](http://localhost:8080)

Ftp server accessible using ftp-client like FileZilla at localhost and port 22.

Portainer:
[http://localhost:9000](http://localhost:9000)

Static site:
[http://localhost:8081](http://localhost:8081)


## Locate and management of credentials ##
Credetials should be saved inside corresponding files in _secrets_ folder:
- _db_admin_pass.txt_ - Administrator password for database.
- _db_user_pass.txt_ - Database user password.
- _ftp_pass.txt_ - Ftp user password.
- _wp_admin_pass.txt_ - WordPress administrator password.
- _wp_user_pass.txt_ - WordPress user password.

## Checking that services run correctly ##

Docker processes can be seen by the command:
```shell
docker ps
```

Logs of running containers can be access by the command:
```shell
make logs
```