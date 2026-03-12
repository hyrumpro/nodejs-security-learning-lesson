# ⚠️ Security Awareness Training Project

**This project is a security educational example.** It demonstrates how malicious code can be hidden in seemingly innocent projects and how to identify and remediate such threats.

---

## 🔒 Security Warning

### Before Running Any Downloaded Code

This project **originally contained malicious code** that was designed to:
- Fetch and execute remote payloads
- Steal environment variables and credentials
- Provide backdoor access to your system

**The malicious code has been removed and documented in `SECURITY_ANALYSIS.md`.**

### Key Lessons

1. **Never run code from untrusted sources without review**
   - Even if it looks like a normal project
   - Even if it has a README with instructions
   - Even if it appears to be a "take-home assessment"

2. **Check for these red flags:**
   - `eval()`, `Function.constructor`, `new Function()`
   - `atob()` / `btoa()` decoding hidden URLs
   - Remote code execution on startup
   - Obfuscated code (javascript-obfuscator patterns)
   - Unusual network requests in middleware

3. **Always audit:**
   - Entry points (`index.js`, `server.js`, `app.js`)
   - Middleware files
   - Environment configuration (`.env`)
   - Dependencies in `package.json`

---

## 📋 Project Overview (Clean Version)

This is a **product catalog application** with:

- **Backend:** Node.js + Express API
- **Frontend:** React with pagination and search
- **Features:** CRUD operations, caching, virtualization

### Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Node.js, Express |
| Frontend | React, React Router |
| Styling | CSS |
| Testing | Jest, React Testing Library |

---

## 🚀 Running the Clean Project

### Prerequisites
- Node.js 18.x or higher
- npm

### Backend

```bash
cd backend
npm install
npm start
# Server runs on http://localhost:3001
```

### Frontend

```bash
cd frontend
npm install
npm start
# App runs on http://localhost:3000
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/items` | List items (paginated) |
| GET | `/api/items/:id` | Get single item |
| GET | `/api/stats` | Get statistics |
| POST | `/api/items` | Create item |
| PUT | `/api/items/:id` | Update item |
| DELETE | `/api/items/:id` | Delete item |

### Query Parameters

- `page` - Page number (default: 1)
- `pageSize` - Items per page (default: 10)
- `q` or `search` - Search term (searches name and category)

---

## 📁 Documentation Files

| File | Purpose |
|------|---------|
| `SECURITY_ANALYSIS.md` | Original malicious code documentation |
| `SECURITY_VERIFICATION.md` | Security verification report |
| `SOLUTION.md` | Implementation approach and trade-offs |

---

## 🔍 Security Checklist for Reviewing Projects

Use this checklist when reviewing any downloaded project:

### Code Review
- [ ] No `eval()` or `Function()` constructors
- [ ] No `atob()`/`btoa()` decoding unknown strings
- [ ] No remote code execution on startup
- [ ] No hidden network requests
- [ ] No obfuscated code patterns

### Configuration Review
- [ ] `.env` files contain only expected variables
- [ ] No base64-encoded URLs
- [ ] No suspicious API keys or endpoints

### Dependency Review
- [ ] All packages are from trusted sources
- [ ] No unusual packages in `package.json`
- [ ] Run `npm audit` to check for vulnerabilities

### Runtime Review
- [ ] Monitor network traffic on startup
- [ ] Check for unexpected file system access
- [ ] Review console output for suspicious activity

---

## 🎯 Learning Objectives

This project teaches:

1. **Code Review Skills** - Identifying malicious patterns
2. **Security Awareness** - Understanding attack vectors
3. **Remediation** - Safely removing threats
4. **Best Practices** - Writing secure code

---

## ⚖️ Disclaimer

This project is for **educational purposes only**. The malicious code examples are documented to help developers learn to identify security threats. Always review code from untrusted sources before execution.

**Original malicious code has been preserved in `SECURITY_ANALYSIS.md` for educational reference only. Do not execute any code from that document.**

---

## 📞 Security Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/security/)
- [npm Security Advisories](https://github.com/advisories)
- [SANS Secure Coding Guidelines](https://www.sans.org/top20-software-vulnerabilities/)
