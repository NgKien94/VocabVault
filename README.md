# VocabVault

VocabVault is a personal vocabulary management web application designed to help users:

- Create and organize vocabulary folders
- Add new words with meanings, examples, parts of speech, and image references
- Review vocabulary using flashcards
- Practice incorrect answers and random review sessions
- Track learning progress by folder

The app is built with Next.js, MongoDB, and Mongoose.

## Features

- Manage vocabulary folders
- Add, edit, and delete vocabulary entries
- Paste images directly into the form from the clipboard
- Study using flashcards
- Review all words or only incorrect ones
- Modern, user-friendly interface

## Tech Stack

- Next.js 16
- React 19
- MongoDB
- Mongoose
- Docker / Docker Compose

## Project Structure

- `src/app` : application UI and API routes
- `src/models` : MongoDB schemas
- `src/lib` : database connection logic
- `src/components` : reusable UI components
- `src/types` : TypeScript type definitions

## Environment Variables

Create a `.env` file based on `.env.example`:

```env
MONGODB_URI=mongodb://localhost:27017/my-vocabulary-app
MONGO_ROOT_USERNAME=admin
MONGO_ROOT_PASSWORD=
```

### Variable explanation

- `MONGODB_URI` : MongoDB connection string
  - Local development: `mongodb://localhost:27017/my-vocabulary-app`
  - MongoDB from Docker Compose: `mongodb://<username>:<password>@localhost:27017/my-vocabulary-app?authSource=admin`
- `MONGO_ROOT_USERNAME`, `MONGO_ROOT_PASSWORD` : MongoDB account, required by Docker Compose. Both are inserted into the connection string as is, so avoid characters such as `@ : / ? # %`. `openssl rand -hex 24` produces a suitable password.

When running with Docker Compose, the app's `MONGODB_URI` is built from these two variables in `docker-compose.yml`. Never commit your `.env` file.

## Running the app locally

1. Install dependencies:

```bash
npm install
```

2. Create the environment file:

```bash
cp .env.example .env
```

3. Start the development server:

```bash
npm run dev
```

4. Open the app in your browser:

```text
http://localhost:3000
```

## Running with Docker Compose

1. Make sure Docker and Docker Compose are installed.

2. Create the environment file and set `MONGO_ROOT_PASSWORD` in it:

```bash
cp .env.example .env
```

3. From the project root, run:

```bash
docker compose up -d --build
```

4. Open the app in your browser:

```text
http://localhost:3000
```

5. MongoDB will be available, with authentication, at:

```text
localhost:27017
```

The containers run a production build (`next build` / `next start`), so run `docker compose up -d --build` again after changing the code. For hot reload, start only the database with `docker compose up -d mongo`, set `MONGODB_URI` in `.env` to the authenticated address above, and run `npm run dev`.

Both ports are bound to `127.0.0.1`, so the app and the database are reachable only from this machine. The API has no authentication; do not expose it to a network without adding access control.

### Upgrading an existing database

MongoDB creates the account from `.env` only when its data volume is empty. If you already have data from an earlier setup, create the account once after starting the containers, using the same values as in `.env`:

```bash
docker compose exec mongo mongosh admin --eval "db.createUser({user: 'admin', pwd: '<password>', roles: ['root']})"
```

### MongoDB Docker configuration

- Host port: `127.0.0.1:27017`
- Container port: `27017`
- Default database: `my-vocabulary-app`

## MongoDB

When the MongoDB container starts for the first time, the database `my-vocabulary-app` is created automatically via `MONGO_INITDB_DATABASE`. You do not need to create the database manually beforehand.

## Available Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Notes
- To stop the containers:

```bash
docker compose down
```

## License

This project is intended for learning and personal development purposes.
