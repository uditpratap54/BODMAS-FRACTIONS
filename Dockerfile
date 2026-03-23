# Official PHP + Apache image
FROM php:8.2-apache

# Copy all project files into Apache's web root
COPY . /var/www/html/

# Enable Apache rewrite module (optional, useful for routing)
RUN docker-php-ext-install mysqli && a2enmod rewrite

# Expose port 80 for Render
EXPOSE 80
