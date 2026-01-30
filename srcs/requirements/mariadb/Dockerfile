FROM alpine:3.22

RUN apk update && apk upgrade && \
	apk add mariadb mariadb-client tzdata sudo && \
	ln -s /usr/share/zoneinfo/Europe/Paris /etc/localtime

COPY conf/mariadb.conf /etc/my.cnf.d/mariadb-server.cnf
COPY tools/mariadb.sh /mariadb.sh

RUN chmod +x /mariadb.sh && \
	mkdir -p /var/run/mysqld && \
	chown -R mysql:mysql /var/run/mysqld && \
	chmod -R 755 /var/run/mysqld && \
	chown -R mysql:mysql /var/lib/mysql && \
	chmod -R 755 /var/lib/mysql && \
	mariadb-install-db

EXPOSE 3306

ENTRYPOINT ["/mariadb.sh"]
