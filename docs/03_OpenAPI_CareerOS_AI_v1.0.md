OpenAPI Specification
Version
1.0

Authentication
POST /auth/register
Create account

POST /auth/login
Login user

POST /auth/refresh
Refresh token

POST /auth/logout
Logout

User Profile
GET /users/profile
Get profile

PUT /users/profile
Update profile

Resume
POST /resume/upload
Upload PDF/DOCX

Request:

{
  "file": "resume.pdf"
}
POST /resume/analyze
Response:

{
  "ats_score": 85,
  "strengths": [],
  "weaknesses": [],
  "recommendations": []
}
Career
POST /career/roadmap
POST /career/skill-gap
Portfolio
POST /portfolio/generate
Response:

{
  "portfolio_url": "",
  "pdf_url": "",
  "qr_url": ""
}
Subscription
POST /subscription/checkout
GET /subscription/status