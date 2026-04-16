import "reflect-metadata";
import express, { type Request, type Response, type NextFunction } from "express";
import cors, { type CorsOptions } from "cors";
import cookieParser from "cookie-parser";
import { AppDataSource } from "./config/data-source.js";
import testRoutes from "./routes/testRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import bcrypt from "bcrypt";
import path from "path";
import { fileURLToPath } from "url"; 
import { User, UserRole } from "./entities/User.js";
import adminProductRoutes from "./routes/adminProductRoutes.js";
import userProfileRouted from "./routes/userProfileRoutes.js"
import orderRoutes from "./routes/orderRoutes.js"
import productRoutes from "./routes/productRoutes.js"
import cartRoutes from "./routes/cartRoutes.js"
import helmet from "helmet";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const app = express();
const PORT = 3000;

export const activeSessions = new Map<number, { email: string; role: string }>();
const whitelist = ["http://localhost:4200", "http://localhost:3000"]
 
const corsOptions: CorsOptions = {
    origin: (origin, callback) => {
        if (!origin || whitelist.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("CORS policy does not allow origin."));
        }
    },
    credentials: true,
    optionsSuccessStatus: 200
}
 
 
app.use(helmet({
    crossOriginResourcePolicy: {
        policy: "cross-origin"
    },
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            scriptSrcAttr: ["'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            connectSrc: ["'self'", "http://localhost:4200", "http://localhost:3000"],
            imgSrc: ["'self'", "data:", "https:", "http:"],
            fontSrc: ["'self'", "data:", "https://fonts.gstatic.com"],
        }
    },
    frameguard: { action: "sameorigin" },
    noSniff: true,
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    }
}));
app.use(cors({
    origin: "http://localhost:4200",
    credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

const PROJECT_ROOT = path.join(__dirname, "..");
const BUILD_PATH = path.join(PROJECT_ROOT, "public");
 
app.use(express. static(BUILD_PATH));
 
// Static folder configuration
app.use("/images", express.static(path.join(__dirname, "../ProductImages")));

app.use('/api/users', userProfileRouted);
app.use("/api/admin", adminRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/test", testRoutes);
app.use("/api/admin", adminProductRoutes);
app.use("/api/products",productRoutes);
app.use("/api/cart",cartRoutes);
app.use("/api/orders",orderRoutes);

app.get("/", (req: Request, res: Response) => {
    res.send("API Running");
});

app.get("/{*path}", (req: Request, res: Response, next: any) => {
    if (req.path.includes(".")) {
        return res.status(404).send("File not found");
    }
 
    const indexPath = path.join(BUILD_PATH, "index.html");
    res.sendFile(indexPath, (err) => {
        if (err) {
            next(err);
        }
    });
});

// Error Handling Middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
});

AppDataSource.initialize()
    .then(async () => {
        console.log("Database Connected");
        const userRepo = AppDataSource.getRepository(User);

        const existingAdmin = await userRepo.findOne({
            where: { email: "admin@gmail.com" }
        });

        if (!existingAdmin) {
            const hashed = await bcrypt.hash("admin123", 10);
            const admin = userRepo.create({
                name: "Admin",
                email: "admin@gmail.com",
                password: hashed,
                role: UserRole.ADMIN
            });

            await userRepo.save(admin);
            console.log("Admin Created");
        }

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Error during Data Source initialization:", err);
    });

  