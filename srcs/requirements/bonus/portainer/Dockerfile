FROM alpine:3.22

ADD https://github.com/portainer/portainer/releases/download/2.33.6/portainer-2.33.6-linux-amd64.tar.gz /tmp/portainer.tar.gz

RUN tar -xzf /tmp/portainer.tar.gz -C /opt \
    && rm /tmp/portainer.tar.gz \
	&& chmod +x /opt/portainer/portainer \
	&& rm /opt/portainer/docker \
	&& apk update && apk upgrade \
	&& apk add tzdata \
	&& ln -s /usr/share/zoneinfo/Europe/Paris /etc/localtime

EXPOSE 9000 9443

ENTRYPOINT ["/opt/portainer/portainer"]
