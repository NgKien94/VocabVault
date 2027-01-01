import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { errorResponse } from '@/lib/apiError';
import Folder from '@/models/Folder';
import Word from '@/models/Word';

interface RouteParams { params: Promise<{ id: string }>; }

export async function GET(_req: NextRequest, { params }: RouteParams) {
  await dbConnect();
  try {
    const { id } = await params;
    const folder = await Folder.findById(id);
    if (!folder) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(folder);
  } catch (error) { return errorResponse(error, 'Failed'); }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  await dbConnect();
  try {
    const { id } = await params;
    const body = await request.json();
    const folder = await Folder.findByIdAndUpdate(id, { name: body.name }, { new: true, runValidators: true });
    if (!folder) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(folder);
  } catch (error) { return errorResponse(error, 'Failed'); }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  await dbConnect();
  try {
    const { id } = await params;
    // Words first: if anything fails midway the folder is still there and the
    // delete can be retried, so no orphaned words are left behind. (A transaction
    // would need a replica set; the project runs a standalone MongoDB.)
    await Word.deleteMany({ folderId: id });
    const folder = await Folder.findByIdAndDelete(id);
    if (!folder) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ message: 'Deleted' });
  } catch (error) { return errorResponse(error, 'Failed'); }
}
