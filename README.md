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
```

### Variable explanation

- `MONGODB_URI` : MongoDB connection string
  - Local development: `mongodb://localhost:27017/my-vocabulary-app`
  - Inside Docker network: `mongodb://mongo:27017/my-vocabulary-app`

When running with Docker Compose, the app environment variables are configured automatically in `docker-compose.yml`.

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

2. From the project root, run:

```bash
docker compose up -d --build
```

3. Open the app in your browser:

```text
http://localhost:3000
```

4. MongoDB will be available at:

```text
localhost:27017
```

### MongoDB Docker configuration

- Host port: `27017`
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
