require("dotenv").config();

const express = require('express');
const cors = require('cors');
const ConnectDB = require('./config/db.cjs');

const app = express();
const PORT = process.env.PORT || 8080;
const corsOptions = {
    origin: ["http://localhost:5173", "https://qnexv1.netlify.app"],
    credentials: true
};

// Apply the existing middleware configuration.
app.use(cors(corsOptions));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(require('cookie-parser')());

// Connect to MongoDB before accepting requests.
ConnectDB();

// Keep the existing health check and mount each feature router at the root.
app.get('/data', (req, res) => {
    res.json({ 'message': 'Welcome to QNex' });
});

app.use('/', require('./routes/auth.routes.cjs'));
app.use('/', require('./routes/user.routes.cjs'));
app.use('/', require('./routes/test.routes.cjs'));
app.use('/', require('./routes/ai.routes.cjs'));
app.use('/', require('./routes/pdf.routes.cjs'));
app.use('/', require('./routes/chatbot.route.cjs'));

// Start the HTTP server on the configured port.
app.listen(PORT, (req, res) => {
    console.log('Server is listening to ' + PORT);
});