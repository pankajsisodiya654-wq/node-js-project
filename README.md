# Pankaj – Notes Database Backend

Node.js + Express + MongoDB Atlas + Mongoose backend for the Notes module.

## 1. Requirements
- Node.js 18 or newer
- MongoDB Atlas account / connection string
- Deepak's authentication API must issue a JWT containing the user's MongoDB id

## 2. Install and run
```bash
npm install
```
Copy `.env.example` to `.env`, then fill in your real values:
```env
PORT=5000
MONGODB_URI=your_real_mongodb_atlas_connection_string
JWT_SECRET=the_same_secret_used_by_Deepak
CLIENT_ORIGIN=http://localhost:5173
```
Start development server:
```bash
npm run dev
```
Or:
```bash
npm start
```
Server base URL: `http://localhost:5000`

## 3. API endpoints

All `/api/notes` endpoints require:
```http
Authorization: Bearer YOUR_LOGIN_JWT
Content-Type: application/json
```

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/notes` | Create note |
| GET | `/api/notes` | List only logged-in user's notes |
| GET | `/api/notes/:id` | Get one of user's notes |
| PUT | `/api/notes/:id` | Update one of user's notes |
| DELETE | `/api/notes/:id` | Delete one of user's notes |
| GET | `/api/notes/search?q=meeting` | Search user's notes |

### Create example
```json
{
  "title": "My first note",
  "content": "Prepare for the project demonstration."
}
```

### Update example
```json
{
  "title": "Updated title",
  "content": "Updated note content"
}
```

### Search example
`GET /api/notes/search?q=project`

## 4. Important integration with Deepak's authentication code

This starter uses `JWT_SECRET` to verify the login token. Set it to the same secret used by Deepak's login API. The token payload must contain the user's MongoDB id in one of these fields: `userId`, `id`, `_id`, or `sub`.

If Deepak uses a different payload property, edit `src/middleware/requireAuth.js` and read that exact property. Do not create a second unrelated secret/token system for the shared app.

The `userId` field in every note is taken from the verified token, never from the request body. Every read, update, delete, and search query is scoped to that user.

## 5. MongoDB Atlas setup
1. Create a cluster in MongoDB Atlas.
2. Create a database user and password.
3. In Network Access, allow your development IP address.
4. Copy the Node.js connection string.
5. Put it in `.env` as `MONGODB_URI`. Replace username/password and URL-encode special characters in the password.

## 6. Test quickly with Postman
1. Start server.
2. Register/login through Deepak's auth API and copy its JWT.
3. In Postman, set Authorization type to Bearer Token and paste the token.
4. Test create, list, search, update, and delete endpoints.

## 7. Security notes
- Never upload `.env` or share your Atlas password/JWT secret.
- `.env` is ignored by Git.
- Notes are isolated by the authenticated user's id.
- This module assumes Deepak's token is signed with the configured shared secret. Confirm the exact secret and payload format with him before team integration.
