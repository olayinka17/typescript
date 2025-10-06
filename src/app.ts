import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import UserRouter from "./routes/user.route.js";
import TasksRouter from "./routes/tasks.route.js";
import CustomError from "./utils/CustomError.js";
import globalErrorHandler from "./controllers/error.controller.js";
const app = express();

app.use(express.json());
app.use("/api/v1/tasks", TasksRouter);
app.use("/api/v1/users", UserRouter);

app.get("/api/v1/", (req: Request, res: Response) => {
  res.send("welcome to the home API");
});

app.use((req: Request, res: Response, next: NextFunction) => {
  throw new CustomError(`can't find ${req.originalUrl} on this server`, 404);
});

app.use(globalErrorHandler);
export default app;
