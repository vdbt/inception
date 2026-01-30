# Developer documentation #
The document explains details of setting environment and configuration for the project and its components.

## How to set up environment from the scratch ##
The environment variables should be defined in _.env_ file in project directory.

### Configuration files ###
Configuration files are located in _conf_ subfolder inside service folder.
Initialization shell scripts are located in _tools_ subfolder inside service folder.
#### Nginx configuration ####

Folder _srcs/requirements/nginx/conf/_ contains:
- customized http error messages in ___erropage-map.conf___
- corresponding code configuration ___erropage-redirector.conf___
- html-template page ___error.html___
- nginx main configuration file ___nginx.conf___.


#### WordPress configuration ####

- Main configuration parameters such as username, port are defined in ___srcs/requirements/wordpress/conf/php.conf___

- Initialization script running during starting container:
___srcs/requirements/wordpress/tools/wordpress.sh___ 


#### MariaDB configuration ####

- Main configuration parameters such as data location, username, port are defined in ___srcs/requirements/mariadb/conf/mariadb.conf___

- Initialization script running during starting container:
___srcs/requirements/mariadb/tools/mariadb.sh___ 

#### Ftp server vsftp configuration ####

- Main configuration is in ___srcs/requirements/bonus/ftp/conf/vsftpd.conf___

- Initialization script running during starting container:
___srcs/requirements/bonus/ftp/tools/vsftpd.sh___ 

#### Redis configuration ####

- Redis configuration parameters are in  ___srcs/requirements/bonus/redis/conf/redis.conf___


#### Static site configuration ####

- Html, css and js files are located in folder ___srcs/requirements/bonus/static/html/___

- Mini webserver source code:
___srcs/requirements/bonus/static/main.go___ 

### Secrets ###
Are organized by files inside _secrets_ folder.
Credetials should be added inside corresponding files in _secrets_ folder:
- ___db_admin_pass.txt___ - Administrator password for database.
- ___db_user_pass.txt___ - Database user password.
- ___ftp_pass.txt___ - Ftp user password.
- __wp_admin_pass.txt___ - WordPress administrator password.
- ___wp_user_pass.txt___ - WordPress user password.

## Build and launch ##
Building and starting:
```shell
make start
```
Stopping the containers:
```shell
make down
```
Stopping and starting containers:
```shell
make restart
```

## Manage containers and volumes ##

Stopping and removing containers:
```shell
make clean
```

Stopping and removing containers, removing volumes.
```shell
sudo make fclean
```

## Data location and persistance ##

- Database data located in __/data/mariadb__ folder.
- WordPress files located in __data/wordpress__ folder.

## Managing containers ##


### List of running containers ###
``docker ps``

### Size of created Docker images ###
``docker image ls`` or ``docker images``.

### Connection to a running container ###
```shell
docker exec -it <container name> sh
```
