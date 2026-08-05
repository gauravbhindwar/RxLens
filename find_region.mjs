import pkg from 'pg';
const { Client } = pkg;

const regions = [
  "us-east-1", "us-east-2", "us-west-1", "us-west-2", 
  "eu-west-1", "eu-west-2", "eu-west-3", "eu-central-1", "eu-north-1", "eu-south-1",
  "ap-south-1", "ap-northeast-1", "ap-northeast-2", "ap-northeast-3", "ap-southeast-1", "ap-southeast-2", "ap-east-1",
  "sa-east-1", "ca-central-1", "af-south-1", "me-south-1"
];

const pass = "IkSnBdH4Tp2n7L3J";
const user = "postgres.oxkredsqxberitzfynpx";

async function testConnection(region) {
  const host = `aws-0-${region}.pooler.supabase.com`;
  const connectionString = `postgresql://${user}:${pass}@${host}:5432/postgres`;
  
  const client = new Client({
    connectionString,
    connectionTimeoutMillis: 5000,
  });

  try {
    await client.connect();
    console.log(`SUCCESS: Region is ${region}`);
    console.log(`URL: ${connectionString}`);
    await client.end();
    process.exit(0);
  } catch (err) {
    // console.log(`Failed ${region}`);
  }
}

async function run() {
  console.log("Testing regions...");
  const promises = regions.map(r => testConnection(r));
  await Promise.allSettled(promises);
  console.log("Could not find the region or connection failed for all.");
  process.exit(1);
}

run();
