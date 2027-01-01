import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

/** Bad input (invalid JSON, schema validation, malformed ObjectId) is 400; anything else is 500. */
export function errorResponse(error: unknown, fallback: string) {
  if (
    error instanceof SyntaxError ||
    error instanceof mongoose.Error.ValidationError ||
    error instanceof mongoose.Error.CastError
  ) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ error: fallback }, { status: 500 });
}
