import mongoose from 'mongoose'

const connectDb = async () => {
    try {
        const connection = await mongoose.connect(
            process.env.MONGO_URI
        );
        console.log("Server connected with database");

    } catch (error) {
        console.error("MongoDb error", error.message)
        process.exit(1);
    }
}

export default connectDb;