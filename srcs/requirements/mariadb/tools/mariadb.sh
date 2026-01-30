#!/bin/sh
RST="\033[0m"
GRAY="\033[90m"
AQUA="\033[38;5;116m"
ORANGE="\033[38;5;215m"
YEL="\033[38;2;219;171;121m"
SKY="\033[38;2;113;190;242m"

echo -e $ORANGE"Starting MariaDB in background..."$RST
/usr/bin/mariadbd-safe &

echo -e $ORANGE"Waiting MariaDB is ready..."$RST
while ! /usr/bin/mariadb-admin ping --silent; do
    sleep 1
done

echo -e $ORANGE"Configurating database"$AQUA $DB_NAME $RST
/usr/bin/mariadb -u root << EOF
CREATE DATABASE IF NOT EXISTS \`$DB_NAME\`;
CREATE USER IF NOT EXISTS '$DB_USER'@'%' IDENTIFIED BY '$(cat /run/secrets/db_user_pass)';
GRANT ALL PRIVILEGES ON \`$DB_NAME\`.* TO '$DB_USER'@'%';
FLUSH PRIVILEGES;
EOF

echo -e $ORANGE"Setting admin password"$RST
/usr/bin/mariadb-admin --user=root password '$(cat /run/secrets/db_admin_pass)'

echo -e $ORANGE"Waiting process completion "$GRAY"(wait)"$ORANGE"..."$RST
wait
