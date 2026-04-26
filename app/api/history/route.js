import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Comparison from '@/models/Comparison';

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const comparison = await Comparison.create(body);
    return NextResponse.json(comparison);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    await connectDB();
    const history = await Comparison.find().sort({ timestamp: -1 }).limit(20);
    return NextResponse.json(history);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    await connectDB();
    const { id } = await req.json();
    await Comparison.findByIdAndDelete(id);
    return NextResponse.json({ message: 'Deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
