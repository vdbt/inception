FROM alpine:3.22

RUN apk update && apk upgrade && \
	apk add tzdata openssl vsftpd && \
	ln -s /usr/share/zoneinfo/Europe/Paris /etc/localtime

EXPOSE 21 40000-40004

COPY conf/vsftpd.conf /etc/vsftpd/vsftpd.conf
COPY tools/vsftpd.sh /vsftpd.sh
RUN mkdir -p /var/run/vsftpd/empty && \
	chmod 755 /var/run/vsftpd/empty && \
	chmod +x /vsftpd.sh

ENTRYPOINT ["/vsftpd.sh"]