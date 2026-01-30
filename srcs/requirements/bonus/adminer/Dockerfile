FROM alpine:3.22

RUN apk update && apk upgrade && \
	apk add php83 php83-fpm php83-mysqli php83-session tzdata && \ 
	ln -s /usr/share/zoneinfo/Europe/Paris /etc/localtime

WORKDIR /var/www/html

ADD https://www.adminer.org/latest.php /var/www/html/index.php

EXPOSE 8080

ENTRYPOINT ["php", "-S", "0.0.0.0:8080"]
