FROM alpine:3.22

RUN apk update && apk upgrade && \
	apk add php83 php83-fpm php83-mysqli php83-phar php83-iconv tzdata \
	php83-mbstring php83-ctype php83-curl php83-redis php83-tokenizer && \
	ln -s /usr/share/zoneinfo/Europe/Paris /etc/localtime && \
	mkdir -p /var/www/html

WORKDIR /var/www/html

ADD https://github.com/wp-cli/wp-cli/releases/download/v2.12.0/wp-cli-2.12.0.phar /usr/local/bin/wp

RUN	sed -i 's/listen = 127.0.0.1:9000/listen = 9000/' /etc/php83/php-fpm.d/www.conf
COPY tools/wordpress.sh /wordpress.sh

RUN chmod +x /usr/local/bin/wp && \
	chmod +x /wordpress.sh && \
	echo "memory_limit = 512M" > /etc/php83/conf.d/memory_limit.ini

EXPOSE 9000

ENTRYPOINT ["/wordpress.sh"]
