#!/bin/sh
RST="\033[0m"
GRAY="\033[90m"
GREEN="\033[0;32m"
AQUA="\033[38;5;116m"
ORANGE="\033[38;5;215m"
YEL="\033[38;2;219;171;121m"
SKY="\033[38;2;113;190;242m"

wp_dir='/var/www/html'

sleep 2

if [ ! -e "wp-config.php" ]
then
	echo -e $ORANGE"wp core download"$RST
	wp core download --allow-root

	echo -e $ORANGE"wp config create"$RST
	wp config create	--allow-root \
						--dbname=${DB_NAME} \
						--dbuser=${DB_USER} \
						--dbpass=$(cat /run/secrets/db_user_pass) \
						--dbhost=mariadb:3306 \
						--path=${wp_dir} \
						--url=https://${DOMAIN_NAME}

	echo -e $ORANGE"wp core install --path=${wp_dir}"$RST
	wp core install 	--allow-root \
						--url=https://${DOMAIN_NAME} \
						--title="$WP_TITLE" \
						--admin_user=${WP_ADMIN} \
						--admin_password=$(cat /run/secrets/wp_admin_pass) \
						--admin_email=${WP_ADMIN_EMAIL} \
						--skip-email \
						--path=${wp_dir}


	echo -e $ORANGE"wp user create"$RST
    wp user create		--allow-root \
						${WP_USER} ${WP_USER_EMAIL} \
						--user_pass=$(cat /run/secrets/wp_user_pass) \
						--path=${wp_dir} \
						--role=author


	echo -e $ORANGE"Configuring Redis..."$RST
    wp config set FORCE_SSL_ADMIN false --allow-root
	wp config set FS_METHOD direct --allow-root
    wp config set WP_REDIS_HOST redis --allow-root
    wp config set WP_REDIS_PORT 6379 --allow-root

	wp config set DISALLOW_FILE_MODS true --allow-root
	wp config set DISALLOW_FILE_EDIT true --allow-root

	echo -e $ORANGE"Installing Redis Plugin..."$RST
    wp plugin install redis-cache --activate --allow-root
    wp redis enable --allow-root

	echo -e $ORANGE"chown -R nobody:nobody /var/www/html/"$RST
	chown -R nobody:nobody /var/www/html/

	echo -e $ORANGE"chmod -R 775 /var/www/html/"$RST
	chmod -R 775 /var/www/html/
fi

/usr/sbin/php-fpm83 -F