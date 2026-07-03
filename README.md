# Prisma Press Backend

A Node.js Express backend with Prisma ORM for a blogging platform.

## Setup

```bash
npm install
```

## Scripts

- `npm run dev` - Start development server with watch mode
- `npm run build` - Build TypeScript to JavaScript
- `npm run start` - Start production server

## Posts API

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | /api/posts | Public | Returns filtered, paginated list of posts |
| GET | /api/posts/stats | ADMIN | Returns aggregate content and user statistics |
| GET | /api/posts/my-posts | USER/ADMIN | Returns posts created by logged-in user |
| GET | /api/posts/:postId | Public | Returns single post and increments view count |
| POST | /api/posts | USER/ADMIN | Creates a new post |
| PATCH | /api/posts/:postId | USER/ADMIN | Updates post with ownership rules |
| DELETE | /api/posts/:postId | USER/ADMIN | Deletes post with ownership rules |

### Create Post Request
```json
{
  "title": "My First Post",
  "content": "Content of the post",
  "thumbnail": "https://example.com/thumbnail.jpg",
  "isFeatured": false,
  "status": "PUBLISHED",
  "tags": ["typescript", "prisma", "express"]
}
```

### Query Parameters (GET /api/posts)
- search, tags, isFeatured, status, authorId, page (default: 1), limit (default: 10), sortBy (default: createdAt), sortOrder (default: desc)

## Comments API

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | /api/comments/author/:authorId | Public | Lists comments by author |
| GET | /api/comments/:commentId | Public | Returns single comment with post info |
| POST | /api/comments | USER/ADMIN | Creates a comment |
| PATCH | /api/comments/:commentId | USER/ADMIN | Updates own comment |
| DELETE | /api/comments/:commentId | USER/ADMIN | Deletes own comment |
| PATCH | /api/comments/:commentId/moderate | ADMIN | Changes comment moderation status |

### Create Comment Request
```json
{
  "content": "This is a comment",
  "postId": "post-id-1"
}
```

## Data Models

**User**: UUID, name, email, password, activeStatus, role, createdAt, updatedAt  
**Profile**: UUID, userId (unique), profilePhoto (optional), bio (optional)  
**Post**: UUID, title, content, thumbnail, isFeatured, status, tags, views, authorId  
**Comment**: UUID, content, authorId, postId, status

## Ownership Rules

- Admins may update or delete any post/comment
- Regular users may update or delete only their own posts/comments
- Regular users may not change isFeatured on posts