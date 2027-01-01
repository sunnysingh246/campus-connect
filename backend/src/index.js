import "dotenv/config"

//dotenv.config({ path: "./.env" });

import app from "./app.js";
import connectDB from "./config/database.js";
import "./config/email.js"

const PORT = process.env.PORT || 8000;

const startServer = async () => {
    try {
        await connectDB();

        const server = app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

        server.on("error", (error) => {
            console.error("Server listening error:", error);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();