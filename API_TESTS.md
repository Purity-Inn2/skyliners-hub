# Skyliners Hub API Testing Guide

## Start Server First
```bash
cd /home/purry/skyliners-hub/server && node server.js
```

Open a **NEW terminal** and run these commands:

---

## 1. Register (First user becomes admin)
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin User","email":"admin@skyliners.com","password":"admin123"}'
```

**Copy the token from the response!**

---

## 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@skyliners.com","password":"admin123"}'
```

---

## 3. Get Current User (replace YOUR_TOKEN)
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 4. Get All Players (REQUIRES AUTH)
```bash
curl -X GET http://localhost:5000/api/players \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 5. Create Player (REQUIRES AUTH + ADMIN)
```bash
curl -X POST http://localhost:5000/api/players \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name":"John Doe","position":"Forward","jerseyNumber":10,"bio":"Star player","photo":"https://example.com/photo.jpg"}'
```

---

## 6. Get All Matches (REQUIRES AUTH)
```bash
curl -X GET http://localhost:5000/api/matches \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 7. Create Match (REQUIRES AUTH + ADMIN)
```bash
curl -X POST http://localhost:5000/api/matches \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"opponent":"Team X","date":"2026-03-10T19:00:00Z","location":"Home Stadium","isHome":true}'
```

---

## 8. Get Announcements (REQUIRES AUTH)
```bash
curl -X GET http://localhost:5000/api/announcements \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 9. Create Announcement (REQUIRES AUTH + ADMIN)
```bash
curl -X POST http://localhost:5000/api/announcements \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"title":"Big Game Tonight","content":"Come support the team at 7 PM!","isPinned":true}'
```

---

## 10. Get Gallery Photos (REQUIRES AUTH)
```bash
curl -X GET http://localhost:5000/api/gallery \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 11. Get Hall of Fame (REQUIRES AUTH)
```bash
curl -X GET http://localhost:5000/api/hof \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 12. Upload Photo (REQUIRES AUTH + ADMIN+MEMBER)
```bash
curl -X POST http://localhost:5000/api/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "image=@/path/to/your/image.jpg"
```

---

## 13. Get All Users (Admin only)
```bash
curl -X GET http://localhost:5000/api/auth/users \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 14. Test without token (should return 401)
```bash
curl -X GET http://localhost:5000/api/players
curl -X GET http://localhost:5000/api/matches
curl -X GET http://localhost:5000/api/announcements
```

---

## Quick Test Script
Save YOUR_TOKEN first:
```bash
export TOKEN="paste_your_token_here"
```

Then run all tests:
```bash
# Use that token
curl -X GET http://localhost:5000/api/players -H "Authorization: Bearer $TOKEN"
```

---

## Security Notes
- **All GET endpoints now require authentication** (previously public)
- Rate limiting: 100 requests per 15 minutes per IP
- NoSQL injection protection enabled
- Parameter pollution protection enabled
- CORS restricted to allowed origins
- Helmet security headers with CSP
- HTTPS enforced in production
- Input validation on all endpoints
- Maximum request body size: 10kb
- Password hashing via bcrypt
- JWT tokens for session management

## Environment Variables
Required: `MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

## Notes
- First registered user gets **admin** role automatically
- Replace `YOUR_TOKEN` with actual token from login/register response
- Server must be running on port 5000
- All protected routes need `Authorization: Bearer TOKEN` header
- Admin-only routes require user with `role: "admin"`
