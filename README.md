# PodStudio



Aplicación web full-stack para la gestión de podcasts y episodios. Permite a los usuarios autenticarse, administrar sus podcasts y gestionar los episodios asociados a cada uno. Incluye control de acceso, persistencia en Supabase y documentación de la API REST mediante Swagger.



## Tecnologías utilizadas



### Frontend

- React

- Vite

- React Router

- Supabase Auth

- JavaScript

- Lucide React



### Backend

- Node.js

- Express

- Supabase JavaScript Client

- CORS

- Swagger UI Express



### Base de datos y autenticación

- Supabase

- PostgreSQL

- Supabase Auth

- Row Level Security (RLS)



## Arquitectura del proyecto



El proyecto está dividido en dos módulos principales:



- `frontend`: interfaz de usuario y consumo de la API.

- `backend`: API REST, controladores, servicios, autenticación y documentación.



```text

PodStudio/

│

├── backend/

│   ├── docs/

│   │   └── openapi.json

│   ├── src/

│   │   ├── config/

│   │   ├── controllers/

│   │   ├── middlewares/

│   │   ├── routes/

│   │   ├── services/

│   │   └── server.js

│   ├── .env.example

│   └── package.json

│

├── frontend/

│   ├── src/

│   ├── .env.example

│   └── package.json

│

├── .gitignore

└── README.md

```



## Funcionalidades



- Registro e inicio de sesión.

- Cierre de sesión.

- Recuperación de contraseña mediante correo electrónico.

- Cambio de contraseña mediante el enlace de recuperación.

- Gestión de podcasts: creación, consulta, actualización y eliminación.

- Gestión de episodios: creación, consulta, actualización y eliminación.

- Validación de datos y reglas de publicación.

- Protección de rutas y endpoints mediante autenticación.

- Control de acceso según el usuario autenticado.

- Roles de usuario y administrador.

- Documentación interactiva de la API mediante Swagger.



## Requisitos previos



- Node.js y npm.

- Cuenta y proyecto configurado en Supabase.

- Git.

- Navegador web actualizado.



## Instalación y configuración



### 1. Clonar el repositorio



```bash

git clone https://github.com/adrianisabril28-art/PodStudio.git

cd PodStudio

```



### 2. Configurar el backend



```bash

cd backend

npm install

```



Crear el archivo `.env` a partir de `.env.example` y configurar las variables:



```env

SUPABASE_URL=https://TU-PROYECTO.supabase.co

SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA_DE_SUPABASE

PORT=3000

FRONTEND_URL=http://localhost:5173

```



Iniciar el servidor:



```bash

npm run dev

```



El backend estará disponible en:



`http://localhost:3000`



### 3. Configurar el frontend



Abrir una segunda terminal:



```bash

cd frontend

npm install

```



Crear el archivo `.env` a partir de `.env.example` y configurar:



```env

VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co

VITE_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA_DE_SUPABASE

VITE_API_URL=http://localhost:3000/api

```



Iniciar el frontend:



```bash

npm run dev

```



La aplicación estará disponible en:



`http://localhost:5173`



**Importante:** No publicar los archivos `.env`, contraseñas, claves privadas ni tokens de acceso. Los archivos `.env.example` contienen únicamente valores de ejemplo.



## Base de datos



PodStudio utiliza PostgreSQL mediante Supabase.



### Tablas principales



**profiles**



Almacena la información del perfil y el rol del usuario.



| Campo | Tipo |

|---|---|

| id | UUID |

| full_name | VARCHAR |

| role | VARCHAR |

| created_at | TIMESTAMPTZ |



El rol predeterminado es `user`.



**podcasts**



Almacena los podcasts creados por los usuarios.



| Campo | Tipo |

|---|---|

| id | UUID |

| user_id | UUID |

| name | VARCHAR |

| topic | VARCHAR |

| presenter | VARCHAR |

| description | TEXT |

| created_at | TIMESTAMPTZ |

| updated_at | TIMESTAMPTZ |



**episodes**



Almacena los episodios relacionados con cada podcast.



| Campo | Tipo |

|---|---|

| id | UUID |

| podcast_id | UUID |

| title | VARCHAR |

| episode_number | INTEGER |

| duration_minutes | INTEGER |

| publication_date | DATE |

| status | VARCHAR |

| created_at | TIMESTAMPTZ |

| updated_at | TIMESTAMPTZ |



### Relaciones



- Un usuario puede tener varios podcasts.

- Un podcast puede tener varios episodios.

- `episodes.podcast_id` referencia `podcasts.id`.

- La relación entre podcasts y episodios utiliza `ON DELETE CASCADE`: al eliminar un podcast, también se eliminan sus episodios asociados.



### Seguridad de la base de datos



Se utilizan políticas Row Level Security (RLS) para restringir el acceso a los registros:



- Los usuarios pueden consultar y administrar sus propios podcasts.

- Los usuarios pueden consultar y administrar los episodios de sus podcasts.

- Los usuarios pueden consultar y administrar su propio perfil bajo las políticas configuradas.

- Existen políticas adicionales para administradores en las operaciones de consulta y eliminación de podcasts.



Para ejecutar el proyecto desde otro entorno, se debe configurar Supabase con las tablas, relaciones, políticas RLS y autenticación correspondientes.



## Autenticación y seguridad



La autenticación se realiza mediante Supabase Auth.



El backend utiliza un middleware que valida el token de acceso enviado en el encabezado:



```http

Authorization: Bearer TOKEN_DE_ACCESO

```



Los endpoints protegidos requieren autenticación. Si no se proporciona un token válido, la API responde con `401 Unauthorized`.



La aplicación también utiliza variables de entorno para mantener la configuración fuera del código fuente.



## Documentación de la API



La documentación interactiva se encuentra en:



`http://localhost:3000/api-docs`



La API utiliza OpenAPI 3.0.3 y autenticación Bearer.



### Endpoints principales



| Método | Endpoint | Función |

|---|---|---|

| GET | `/` | Verificar funcionamiento de la API |

| GET | `/api/health` | Consultar estado del servidor |

| GET | `/api/private` | Verificar acceso autenticado |

| GET | `/api/podcasts` | Consultar podcasts |

| POST | `/api/podcasts` | Crear podcast |

| GET | `/api/podcasts/{id}` | Consultar podcast |

| PUT | `/api/podcasts/{id}` | Actualizar podcast |

| DELETE | `/api/podcasts/{id}` | Eliminar podcast |

| GET | `/api/episodes/podcast/{podcastId}` | Consultar episodios |

| POST | `/api/episodes/podcast/{podcastId}` | Crear episodio |

| GET | `/api/episodes/podcast/{podcastId}/{id}` | Consultar episodio |

| PUT | `/api/episodes/podcast/{podcastId}/{id}` | Actualizar episodio |

| DELETE | `/api/episodes/podcast/{podcastId}/{id}` | Eliminar episodio |



### Validaciones de episodios



- El número del episodio debe ser un entero positivo.

- La duración, cuando se proporciona, debe ser un entero positivo.

- El estado debe ser `draft` o `published`.

- La fecha debe tener formato `YYYY-MM-DD`.

- Para publicar un episodio se requiere título, fecha de publicación y duración positiva.

- No se permite repetir el número de episodio dentro del mismo podcast.



## Pruebas realizadas



Se realizaron pruebas manuales mediante Swagger UI.



Entre los escenarios comprobados se encuentran:



- Acceso a endpoints protegidos sin token: respuesta `401 Unauthorized`.

- Consulta de podcasts con autenticación: respuesta `200 OK`.

- Actualización y consulta posterior de un podcast.

- Creación de episodios: respuesta `201 Created`.

- Consulta de episodios creados.

- Actualización y eliminación de episodios.

- Verificación de que un episodio eliminado ya no aparece en la consulta.

- Recuperación de contraseña mediante correo electrónico.

- Inicio de sesión con la nueva contraseña.



## Ejecución del proyecto



Para trabajar con la aplicación se deben mantener abiertos dos procesos:



1. El servidor backend mediante `npm run dev`.

2. El servidor frontend mediante `npm run dev`.



Ambos módulos deben estar configurados con las variables de entorno correspondientes y conectados al mismo proyecto de Supabase.



## Autores



Proyecto académico desarrollado como aplicación full-stack para la gestión de podcasts y episodios.
