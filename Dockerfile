FROM node:14

ENV TZ=America/Guayaquil
WORKDIR /app
COPY package.json /app
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone
RUN npm install
COPY . /app
CMD npm start
