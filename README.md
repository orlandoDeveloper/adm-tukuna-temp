# Instalación y configuración ambiente de desarrollo Windows!
# Front-End / Back-End
Guía para el proceso de instalación y configuración del ambiente de desarrollo en SO. Windows (Proyecto Tukuna)

# Pre - Requisitos
- Descargar e instalar java OpenJDK 11
  https://corretto.aws/downloads/latest/amazon-corretto-11-x64-windows-jdk.msi.
- Verificar el **path** que este configurado correctamente en la sección de variables de entorno con la versión solicitada.
  ![Image of Yaktocat](https://i.ibb.co/FHyMXkb/amazon-corretto-11-0-10-9-1.jpg)
## Instalación

1. Instalar Git for windows para la ejecución de comandos git para windows y linux
   [Git for Windows](https://gitforwindows.org/)
   ![Image of Yaktocat](https://i.ibb.co/XxV8dMp/Git-2-29-2-2-64-bit.jpg)
2. Instalar Node.js y su gestor de paquetes NPM.
   [NodeJs](https://nodejs.org/es/download/current/)
   ![Image of Yaktocat](https://i.ibb.co/Rbh4m18/node-v15-8-0-x64.jpg)
3. Instalar cliente Git de versionamiento
   [Cliente Git](https://www.sourcetreeapp.com/)
   ![Image of Yaktocat](https://i.ibb.co/2Fxm4JQ/Source-Tree-Setup-3-4-2.jpg)
4. Instalar y configurar contenedor Docker
   [Docker](https://hub.docker.com/editions/community/docker-ce-desktop-windows)

## IDE de desarrollo
Para el desarrollo se detalle las herramientas que se utilizaran:

- Instalar webstorm de Jetbrains
  https://www.jetbrains.com/webstorm/download/#section=windows
  ![Image of Yaktocat](https://i.ibb.co/zQD1WWp/Web-Storm-2020-3-2.jpg)
- Instalar InteliJ de Jetbrains Community
  https://www.jetbrains.com/idea/download/#section=windows
  ![Image of Yaktocat](https://i.ibb.co/k3r6NtC/idea-IC-2020-3-2.jpg)
- Configurar PLSQLDeveloper
- [PL/SQL Developer](https://www.software-shop.com/producto/pl-sql-developer)
  ![Image of Yaktocat](https://i.ibb.co/9Z20rg0/PLSQLDeveloper-8-0-3-1510.jpg)
## Configuración adicional

- Configurar maven para la compilación del proyecto
  1.- Descargar desde sitio oficial [maven](https://maven.apache.org/download.cgi)
  2.- Configurar variable de entorno
> M2_HOME = C:\developer\apache-maven
![Image of Yaktocat](https://i.ibb.co/JzZgGv3/apache-maven-3-6-3-2.jpg)
- Habilitar la Bash de Ubuntu en Windows 10
  [Enlace de configuracion](https://ubunlog.com/como-habilitar-la-bash-de-ubuntu-en-windows-10/)

