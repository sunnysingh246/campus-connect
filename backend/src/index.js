import dotenv from 'dotenv'
dotenv.config({
    path: "./.env"
})
import app from './app.js'

import connectDb from './config/database.js'

const PORT = process.env.PORT || 8000

const startServer = async () => {
    try {
        await connectDb()
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`)
        })
    } catch (error) {
        console.error("Server failed: ", error.message)
    }
};

startServer();  