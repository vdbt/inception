FROM alpine:3.22

RUN apk update && apk upgrade && \
	apk add openssl nginx tzdata && \
	ln -s /usr/share/zoneinfo/Europe/Paris /etc/localtime && \
	mkdir /etc/nginx/ssl && \
	openssl req -x509 -newkey rsa:2048 -nodes \
		-out /etc/nginx/ssl/inception.crt \
		-keyout /etc/nginx/ssl/inception.key \
		-subj "/C=FR/ST=Normandie/L=Le Havre/O=Fournil artisanal du code/OU=Web UI dept./CN=vbuchin.42.fr/UID=vbuchin" \
		-addext "subjectAltName=DNS:vbuchin.42.fr" && \
	rm -rf /etc/nginx/http.d/default.conf

RUN mkdir -p /etc/nginx/conf.custom/ /var/www/error/

COPY conf/errorpage-map.conf /etc/nginx/conf.custom/
COPY conf/errorpage-redirector.conf /etc/nginx/conf.custom/
COPY conf/error.html /var/www/error/error.html
COPY conf/nginx.conf /etc/nginx/http.d/inception.conf

EXPOSE 443

ENTRYPOINT ["nginx", "-g", "daemon off;"]
