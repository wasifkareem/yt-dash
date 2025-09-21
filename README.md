# YouTube Dashboard

A Next.js application for managing YouTube videos, comments, and personal notes. This dashboard allows you to view video details, interact with comments, and maintain private notes for your content.

## Features

- **Video Management**: Load and edit video titles and descriptions
- **Comment System**: View, post, reply to, and delete comments
- **Personal Notes**: Add private notes for each video
- **Data Persistence**: All data persists across browser sessions using localStorage
- **YouTube Integration**: Full integration with YouTube Data API v3

## Getting Started

### Prerequisites

- Node.js 18+ 
- YouTube Data API v3 credentials
- Google OAuth 2.0 credentials

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd yt-dash
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. Set up environment variables:
Create a `.env.local` file with:
```env
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
```

4. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## API Endpoints

### Authentication
- **NextAuth.js** - `/api/auth/[...nextauth]`
  - Handles Google OAuth authentication
  - Manages access tokens for YouTube API

### YouTube API Endpoints

#### Video Operations
- **GET** `/api/youtube/video?videoId={id}`
  - Fetches video details including title, description, thumbnails, and statistics
  - Returns YouTube API video resource

- **POST** `/api/youtube/updateVideo`
  - Updates video title and description
  - Body: `{ videoId, title, description }`
  - Requires authentication

#### Comment Operations
- **GET** `/api/youtube/commentThreads?videoId={id}`
  - Fetches all comment threads for a video
  - Returns paginated comment threads with replies count

- **POST** `/api/youtube/postComment`
  - Posts a new comment to a video
  - Body: `{ videoId, text }`
  - Requires authentication

- **DELETE** `/api/youtube/deleteComment?commentId={id}`
  - Deletes a specific comment
  - Requires authentication and comment ownership

#### Reply Operations
- **GET** `/api/youtube/replies?parentId={id}`
  - Fetches replies for a specific comment
  - Returns paginated reply threads

- **POST** `/api/youtube/reply`
  - Posts a reply to an existing comment
  - Body: `{ parentId, text }`
  - Requires authentication

### Notes API
- **GET** `/api/notes?videoId={id}`
  - Fetches all notes for a specific video
  - Returns array of note objects with timestamps

- **POST** `/api/notes?videoId={id}`
  - Creates a new note for a video
  - Body: `{ text }`
  - Stores notes locally (extend for database storage)

## Usage

1. **Sign in** with your Google account that has YouTube channel access
2. **Load a video** by entering a YouTube video ID
3. **View and edit** video details (title/description)
4. **Interact with comments**:
   - View existing comments and replies
   - Post new comments
   - Reply to existing comments
   - Delete your own comments
5. **Add notes** for personal reference

## Project Structure

```
yt-dash/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.js
│   │   ├── notes/route.js
│   │   └── youtube/
│   │       ├── video/route.js
│   │       ├── updateVideo/route.js
│   │       ├── commentThreads/route.js
│   │       ├── postComment/route.js
│   │       ├── deleteComment/route.js
│   │       ├── replies/route.js
│   │       └── reply/route.js
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── README.md
└── package.json
```

## Technologies Used

- **Next.js 14** - React framework with App Router
- **NextAuth.js** - Authentication library
- **YouTube Data API v3** - YouTube integration
- **Tailwind CSS** - Utility-first CSS framework
- **React Hooks** - State management and side effects

## YouTube API Scopes Required

- `https://www.googleapis.com/auth/youtube` - Manage YouTube account
- `https://www.googleapis.com/auth/youtube.force-ssl` - Manage YouTube account (SSL)

## Development Notes

- All video data, comments, and notes persist in localStorage
- Delete functionality only works for comments owned by the authenticated user
- API rate limits apply as per YouTube Data API quotas
- Error handling implemented for API failures

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).
