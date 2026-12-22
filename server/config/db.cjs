const mongoose = require('mongoose');

// Connect to the database URL configured in the environment.
async function ConnectDB() {
    try {
        await mongoose.connect(process.env.DB_URL);
        console.log("Database Connected with QNeX!");
    } catch (err) {
        console.log(err.message);
        return;
    }
}

module.exports = ConnectDB;
