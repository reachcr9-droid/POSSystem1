
FROM php:8.2-apache


RUN a2enmod rewrite headers expires deflate


RUN apt-get update \
 && apt-get install -y --no-install-recommends libsqlite3-dev \
 && docker-php-ext-install pdo pdo_sqlite \
 && rm -rf /var/lib/apt/lists/*


ENV APACHE_DOCUMENT_ROOT /var/www/html


RUN sed -ri 's|AllowOverride None|AllowOverride All|g' /etc/apache2/apache2.conf \
 && sed -ri 's|AllowOverride None|AllowOverride All|g' /etc/apache2/conf-available/docker-php.conf


COPY . /var/www/html/


RUN mkdir -p /var/www/html/data \
 && chown -R www-data:www-data /var/www/html \
 && chmod -R 755 /var/www/html \
 && chmod -R 775 /var/www/html/data


EXPOSE 80
