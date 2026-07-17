import express, { type Response, type Request } from "express";
import authRoutes from './routes/auth.route.js'
import "dotenv/config"
import { logger } from "./middlewares/logger.middleware.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/database.js";

const app = express();

await connectDB();

app.use(express.json())
app.use(express.urlencoded())
app.use(logger)

const PORT = env.PORT;

app.get('/api', (_req: Request, res: Response) => {
    res.json({status: 'OK', message: "Server is running"})
})
 
app.use('/api/auth/', authRoutes)

app.listen(PORT, () => {
    console.log(`App is running on port ${PORT}`)
})