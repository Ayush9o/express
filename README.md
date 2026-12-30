# TaskFlow

A project and task management app with a drag-and-drop task board, comments, file attachments, real-time updates and email notifications.

## Tech Stack

- **Client:** React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, React Router, dnd-kit
- **Server:** Node.js, Express, TypeScript, Zod, JWT auth
- **Database:** MongoDB (Mongoose)
- **Real-time:** Socket.IO
- **Email queue:** BullMQ + Redis, Nodemailer
- **File storage:** Cloudinary

## Local Setup

**You need:** Node.js 22.22+, MongoDB, Redis, a Cloudinary account and SMTP credentials (e.g. Mailtrap).

### 1. Clone and install

```bash
git clone https://github.com/Ayush9o/express.git
cd express
npm install --prefix server
npm install --prefix client
```

### 2. Configure environment

```bash
cp server/.example.env server/.env
echo "VITE_API_URL=http://localhost:3000/api/v1" > client/.env
```

Fill in the blank and placeholder values in `server/.env`. For example:

```env
JWT_SECRET=<long-random-string>
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=<another-long-random-string>
MONGO_URI=mongodb://localhost:27017/taskflow
REDIS_URL=redis://localhost:6379
```

The server won't start if the MongoDB, Redis, JWT, SMTP or Cloudinary values are missing.

### 3. Run

Use three terminals, each from the project root:

```bash
npm run dev --prefix server      # API on http://localhost:3000
npm run worker --prefix server   # email worker
npm run dev --prefix client      # app on http://localhost:5173
```

Open http://localhost:5173.
