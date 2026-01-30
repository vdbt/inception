FROM alpine:3.22

RUN apk update && apk upgrade && \
	apk add tzdata redis && \
	ln -s /usr/share/zoneinfo/Europe/Paris /etc/localtime

COPY conf/redis.conf /etc/redis.conf

EXPOSE 6379

ENTRYPOINT ["redis-server", "/etc/redis.conf"]
