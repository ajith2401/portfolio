// src/app/api/photography/[slug]/route.js
import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { PhotoService } from '@/models';
import { verifyAdminAuth, adminUnauthorizedResponse } from '@/lib/authGuard';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request, props) {
  const params = await props.params;
  try {
    await connectDB();
    
    const { slug } = params;
    if (!slug) {
      return NextResponse.json(
        { error: 'Slug is required' },
        { status: 400 }
      );
    }
    
    const service = await PhotoService.findOne({ slug });
    
    if (!service) {
      return NextResponse.json(
        { error: 'Service not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(service);
  } catch (error) {
    console.error('Error fetching photography service:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request, props) {
  const params = await props.params;
  const auth = verifyAdminAuth(request);
  if (!auth.authorized) {
    return adminUnauthorizedResponse(auth.error);
  }

  try {
    await connectDB();
    
    const { slug } = params;
    if (!slug) {
      return NextResponse.json(
        { error: 'Slug is required' },
        { status: 400 }
      );
    }
    
    const updates = await request.json();
    
    const service = await PhotoService.findOneAndUpdate(
      { slug },
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    );
    
    if (!service) {
      return NextResponse.json(
        { error: 'Service not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(service);
  } catch (error) {
    console.error('Error updating photography service:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return NextResponse.json(
        { error: 'Validation failed', details: validationErrors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request, props) {
  const params = await props.params;
  const auth = verifyAdminAuth(request);
  if (!auth.authorized) {
    return adminUnauthorizedResponse(auth.error);
  }

  try {
    await connectDB();
    
    const { slug } = params;
    if (!slug) {
      return NextResponse.json(
        { error: 'Slug is required' },
        { status: 400 }
      );
    }
    
    const service = await PhotoService.findOneAndDelete({ slug });
    
    if (!service) {
      return NextResponse.json(
        { error: 'Service not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Error deleting photography service:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}