import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

mongoose.Promise = global.Promise;

export default class Connection {
  private mongoServer: MongoMemoryServer | null ;
  public connection: any 

    constructor() {
      this.mongoServer = null;
      this.connection = null;
    }
  async connect(): Promise<void> {
    this.mongoServer = await MongoMemoryServer.create();
    const mongoUri = await this.mongoServer.getUri();
    this.connection = (
      await mongoose.connect(mongoUri, {
        // useNewUrlParser: true,
        // useUnifiedTopology: true
      })
    ).connection;
  }
  async disconnect(): Promise<void> {
    await mongoose.disconnect();
    if (this.mongoServer) {
      await this.mongoServer.stop();
    }
  }

  async cleanup(): Promise<void> {
    if (!this.connection) return;

    const conn = this.connection

    const models = Object.keys(conn.models);
;
    const promises: string[] = []
    models.map((model) =>
      promises.push(conn.models[model].deleteMany({}))
    );

    
    await Promise.all(promises);
  }
}

export const connect = async (): Promise<Connection> => {
  const conn = new Connection();
  await conn.connect();
  return conn;
};
