import dns from 'node:dns';
import mongoose from 'mongoose';

dns.setServers(['8.8.8.8', '1.1.1.1']);

export async function connectToMongoDB(): Promise<typeof mongoose> {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) {
            throw new Error('MONGODB_URI environment variable is not defined');
        }
        await mongoose.connect(uri);

        console.log('You successfully connected to MongoDB!');

        return mongoose;
    } catch (err: any) {
        console.error('MongoDB connection failed:', err.message);
        throw err;
    }
}

export async function disconnectFromMongoDB(): Promise<void> {
    await mongoose.connection.close();
}
