import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { errorResponse } from '@/lib/apiError';
import Folder from '@/models/Folder';

export async function GET() {
  await dbConnect();
  try {
    const folders = await Folder.find({}).sort({ createdAt: -1 });
    return NextResponse.json(folders);
  } catch (error) { return errorResponse(error, 'Failed to fetch folders'); }
}

export async function POST(request: NextRequest) {
  await dbConnect();
  try {
    const body = await request.json();
    const folder = await Folder.create({ name: body.name });
    return NextResponse.json(folder, { status: 201 });
  } catch (error) { return errorResponse(error, 'Failed to create folder'); }
}
