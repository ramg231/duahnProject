FROM nginx:stable-alpine

WORKDIR /usr/share/nginx/html

# Copia tu build manual (por ejemplo, dist/*)
COPY ./dist/ ./

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]