import mongoose, { connection } from 'mongoose'

const connectDb = async () => {
    try {
        const connect = await mongoose.connect(
            process.env.MONGO_URI
        );
        console.log(
            `MongoDB connected:${connection.connection.host}`
        );

    } catch (error) {
        console.error("MongoDb error", error.message)
        process.exit(1);
    }
}

export default connectDb;