import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { NextRequest, NextResponse } from "next/server";

const DB = path.join(process.cwd(), "data", "notes.json");

function readDB() {
  try {
    return JSON.parse(fs.readFileSync(DB, "utf8") || "{}");
  } catch {
    return {};
  }
}

function writeDB(obj) {
  fs.mkdirSync(path.dirname(DB), { recursive: true });
  fs.writeFileSync(DB, JSON.stringify(obj, null, 2));
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const videoId = searchParams.get('videoId');
  
  if (!videoId) {
    return NextResponse.json({ error: "videoId required" }, { status: 400 });
  }

  const db = readDB();
  db[videoId] = db[videoId] || [];
  
  return NextResponse.json(db[videoId]);
}

export async function POST(request) {
  const { searchParams } = new URL(request.url);
  const videoId = searchParams.get('videoId');
  
  if (!videoId) {
    return NextResponse.json({ error: "videoId required" }, { status: 400 });
  }

  const { text } = await request.json();
  const db = readDB();
  db[videoId] = db[videoId] || [];
  
  const note = { id: uuidv4(), text, createdAt: new Date().toISOString() };
  db[videoId].push(note);
  writeDB(db);
  
  return NextResponse.json(note);
}
