import request from "supertest"
import app from "../app.js"
import {connect} from "./database.js"
import  Connection from "./database.js"


describe('user endpoints', () => {
    let conn: Connection

    beforeAll(async (): Promise<void> => {
        conn = await connect()
    })

    afterEach(async (): Promise<void> => {
        await conn.cleanup()
    })

    afterAll(async (): Promise<void> => {
        await conn.disconnect()
    })

    it("should return 201", async (): Promise<void> => {
        const response = await request(app).post("/api/v1/users/signup").send({
            username: "olayinka",
            email: "ola@example.com",
            password: "12345678",
            confirmedPassword: "12345678"
        })

        expect(response.statusCode).toBe(201)
        expect(response.body).toHaveProperty("status", "success")
        expect(response.body).toHaveProperty("token")
        expect(response.body).toHaveProperty("data")
        expect(response.body.data).toHaveProperty("user")
    })

    it("should return 200", async (): Promise<void> => {
        await request(app).post("/api/v1/users/signup").send({
            username: "Fola",
            email: "fola@example.com",
            password: "fola12345678",
            confirmedPassword: "fola12345678",
        })

        const response = await request(app).post("/api/v1/users/login").send({
            email: "fola@example.com",
            password: "fola12345678"
        })

        expect(response.statusCode).toBe(200)
        expect(response.body).toHaveProperty("status", "success")
        expect(response.body.data).toHaveProperty("user")
        

    })
})
