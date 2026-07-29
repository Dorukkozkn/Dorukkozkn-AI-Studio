import { MongoClient } from 'mongodb';

const uri = process.env.MONGO_URL;
const dbName = process.env.DB_NAME || 'creatoros';

let clientPromise;
if (!global._mongo) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 4000 });
  global._mongo = client.connect().catch((e) => { console.error('Mongo connect failed', e.message); return null; });
}
clientPromise = global._mongo;

export async function db() {
  const c = await clientPromise;
  if (!c) return null;
  return c.db(dbName);
}
