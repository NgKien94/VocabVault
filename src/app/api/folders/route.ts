import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Folder from '@/models/Folder';

export async function GET() {
  await dbConnect();
  try {
    const folders = await Folder.find({}).sort({ createdAt: -1 });
    return NextResponse.json(folders);
  } catch { return NextResponse.json({ error: 'Failed to fetch folders' }, { status: 500 }); }
}

export async function POST(request: NextRequest) {
  await dbConnect();
  try {
    const body = await request.json();
    const folder = await Folder.create({ name: body.name });
    return NextResponse.json(folder, { status: 201 });
  } catch { return NextResponse.json({ error: 'Failed to create folder' }, { status: 500 }); }
}
