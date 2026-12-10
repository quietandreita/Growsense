# GrowSense

## Qué necesitas

- Docker Desktop abierto
- Node.js
- La app Expo Go en el celular
- Celular y computadora en la misma red

## Pasos

1. Copia .env.example y renómbralo .env y cambia las dos claves por las tuyas

2. En la carpeta server, ejecuta npm install

3. En la carpeta principal, ejecuta: docker compose up -d --build

4. Abre en el navegador: http://localhost:3001/health
   Si aparece {"ok":true,"db":"mysql"} el servidor funciona

5. Escribe ipconfig y copia tu direccion IPV4

6. En el .env, cambia la última línea: EXPO_PUBLIC_API_URL=http://PEGA_LA_IP_AQUI:3001

7. Ejecuta: npm install y luego npx expo start -c

8. Escanea el QR

## Para apagar

docker compose stop ,en la carpeta del proyecto

## Si no conecta

- Revisa que Docker esté abierto
- Revisa que la IP del .env sea la de tu pc
- Reinicia la app con: npx expo start -c

## Para iniciar docker si no se hizo ningun cambio y no es la primera vez
docker compose up -d

http://localhost:3001/plantas/fotos/NOMBRE-DEL-ARCHIVO

docker compose exec db mysql -u growsense -p GrowSense -e "SELECT nombre, foto FROM plantas;"