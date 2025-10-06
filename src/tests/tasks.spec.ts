import request from "supertest";
import app from "../app.js";
import { connect } from "./database.js";
import  Connection  from "./database.js";


describe("tasks API", (): void => {
  let conn: Connection;
  let token: string;
  beforeAll(async (): Promise<void> => {
    conn = await connect();
  });

  beforeEach(async (): Promise<void> => {
    const response = await request(app).post("/api/v1/users/signup").send({
      username: "daniel",
      email: "ola@gmail.com",
      password: "ola1234567",
      confirmedPassword: "ola1234567",
    });
    token = response.body.token;
  });

  afterEach(async (): Promise<void> => {
    await conn.cleanup();
  });

  afterAll(async (): Promise<void> => {
    await conn.disconnect();
  });

  it("should return 201", async (): Promise<void> => {
    const response = await request(app)
      .post("/api/v1/tasks")
      .set("authorization", `Bearer ${token}`)
      .send({
        title: "chores",
        content: "At exactly 4 pm today i wash my clothes.",
      });
    expect(response.statusCode).toBe(201);
    expect(response.body).toHaveProperty("data");
    expect(response.body.data).toHaveProperty("task");
  });

  it("should return 200", async (): Promise<void> => {
    await request(app)
      .post("/api/v1/tasks")
      .set("authorization", `Bearer ${token}`)
      .send({
        title: "chores",
        content: "I really need to sweep my room.",
      });
    const response = await request(app)
      .get("/api/v1/tasks")
      .set("authorization", `Bearer ${token}`);
    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty("status", "success");
    expect(response.body).toHaveProperty("data");
    expect(response.body.data).toHaveProperty("tasks");
  });

  it("should return 404 when task is not found", async (): Promise<void> => {
    const response = await request(app)
      .patch("/api/v1/tasks/68474a18ca19357ad2f7549f")
      .set("authorization", `Bearer ${token}`)
      .send({
        state: "completed",
      });

    expect(response.statusCode).toBe(404);
    expect(response.body).toHaveProperty("status", "fail");
    expect(response.body).toHaveProperty(
      "message",
      "specified task with the id not found"
    );
  });

  it("should return 200", async (): Promise<void> => {
    const newTask = await request(app)
      .post("/api/v1/tasks")
      .set("authorization", `Bearer ${token}`)
      .send({
        title: "chores",
        content: "I really need to sweep.",
        state: "completed",
      });
    const taskId = newTask.body.data.task._id;

    const response = await request(app)
      .delete(`/api/v1/tasks/${taskId}`)
      .set("authorization", `Bearer ${token}`);
    expect(response.statusCode).toBe(200)
    expect(response.body).toHaveProperty("status", "success")
  });
});
