#!/bin/sh
set -e
RST="\033[0m"
AQUA="\033[38;5;116m"
ORANGE="\033[38;5;215m"

echo -e $ORANGE"Checking if user $AQUA ${FTP_USER} $ORANGE exists..."$RST
if ! id -u ${FTP_USER} &>/dev/null ;
then
	echo -e $ORANGE"Creating user $AQUA ${FTP_USER}$ORANGE..."$RST
	adduser -D ${FTP_USER}
	adduser ${FTP_USER} nobody

	echo -e $ORANGE"Setting user password..."$RST
	echo "${FTP_USER}:$(cat /run/secrets/ftp_pass)" | chpasswd

	echo -e $ORANGE"Creating $AQUA /home/${FTP_USER}/ftp/files"$RST
	mkdir -p /home/${FTP_USER}/ftp/files

	echo -e $ORANGE"chown ${FTP_USER}:${FTP_USER} /home/${FTP_USER}/ftp/files"$RST
	chown ${FTP_USER}:nobody /home/${FTP_USER}/ftp/files

	echo -e $ORANGE"chown -R $FTP_USER:nobody /var/www/html/"$RST
	chown -R $FTP_USER:nobody /var/www/html/

	echo -e $ORANGE"chmod -R 775 /var/www/html/"$RST
	chmod -R 755 /var/www/html/
fi

echo -e $ORANGE'Starting vsftpd...'$RST
exec /usr/sbin/vsftpd /etc/vsftpd/vsftpd.conf
