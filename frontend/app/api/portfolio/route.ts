import * as admin from 'firebase-admin';
import { NextRequest } from 'next/server';

// Use the same Firebase Admin instance as chat route
if (!admin.apps.length) {
    try {
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
                clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
                privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
            })
        });
    } catch (error) {
        console.error('Firebase Admin initialization error:', error);
    }
}

const db = admin.firestore();

// Helper function to verify token
async function verifyAuth(req: NextRequest): Promise<string | null> {
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
        return null;
    }

    const idToken = authHeader.split('Bearer ')[1];
    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        return decodedToken.uid;
    } catch (error) {
        console.error('Token verification failed:', error);
        return null;
    }
}

// GET: Fetch user portfolio
export async function GET(req: NextRequest) {
    const userId = await verifyAuth(req);
    if (!userId) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    try {
        const portfolioRef = db.collection('users').doc(userId).collection('portfolio');
        const snapshot = await portfolioRef.get();

        const portfolio = snapshot.docs.map(doc => ({
            ticker: doc.id,
            ...doc.data()
        }));

        return new Response(JSON.stringify({ portfolio }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('Error fetching portfolio:', error);
        return new Response(JSON.stringify({ error: 'Failed to fetch portfolio' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// POST: Add stock to portfolio
export async function POST(req: NextRequest) {
    const userId = await verifyAuth(req);
    if (!userId) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    try {
        const { ticker, avg_cost, quantity, currency } = await req.json();

        if (!ticker || avg_cost === undefined) {
            return new Response(JSON.stringify({ error: 'Missing required fields' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        await db.collection('users').doc(userId).collection('portfolio').doc(ticker).set({
            avg_cost: parseFloat(avg_cost),
            quantity: quantity !== undefined ? parseFloat(quantity) : 0,
            currency: currency || 'USD',
            updated_at: admin.firestore.FieldValue.serverTimestamp()
        });

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('Error adding stock:', error);
        return new Response(JSON.stringify({ error: 'Failed to add stock' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// DELETE: Remove stock
export async function DELETE(req: NextRequest) {
    const userId = await verifyAuth(req);
    if (!userId) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    try {
        const { searchParams } = new URL(req.url);
        const ticker = searchParams.get('ticker');

        if (!ticker) {
            return new Response(JSON.stringify({ error: 'Missing ticker' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        await db.collection('users').doc(userId).collection('portfolio').doc(ticker).delete();

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('Error deleting stock:', error);
        return new Response(JSON.stringify({ error: 'Failed to delete stock' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
