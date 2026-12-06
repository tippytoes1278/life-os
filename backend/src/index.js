// Local dev server. In production the same app runs as a Vercel function (frontend/api/index.js).
const app = require('./app')

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`))
