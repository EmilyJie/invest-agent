import { createUIMessageStream, createUIMessageStreamResponse, type UIMessage } from "ai";
import * as admin from 'firebase-admin';

// Initialize Firebase Admin SDK (only once)
if (!admin.apps.length) {
    try {
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
                clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
                privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
            })
        });
        console.log('Firebase Admin initialized successfully');
    } catch (error) {
        console.error('Firebase Admin initialization error:', error);
    }
}

export async function POST(req: Request) {
    try {
        // 1. Verify Firebase ID Token
        const authHeader = req.headers.get('authorization');
        if (!authHeader?.startsWith('Bearer ')) {
            return new Response(JSON.stringify({ error: 'Unauthorized: Missing token' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const idToken = authHeader.split('Bearer ')[1];
        let userId: string;

        try {
            const decodedToken = await admin.auth().verifyIdToken(idToken);
            userId = decodedToken.uid;
            console.log('Authenticated user:', userId);
        } catch (error) {
            console.error('Token verification failed:', error);
            return new Response(JSON.stringify({ error: 'Unauthorized: Invalid token' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const { messages }: { messages: UIMessage[] } = await req.json();

        // Get the user's latest message text
        const lastMessage = messages[messages.length - 1];
        const lastMessageText = lastMessage.parts
            .filter((part) => part.type === "text")
            .map((part) => {
                if (part.type === "text") {
                    return part.text;
                }
                return "";
            })
            .join("");

        // Create a UI Message stream
        const stream = createUIMessageStream({
            execute: async ({ writer }) => {
                try {
                    const backendUrl = process.env.BACKEND_API_URL || "http://127.0.0.1:8000";

                    // 2. Pass user_id to Python backend
                    const response = await fetch(`${backendUrl}/api/chat`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                            message: lastMessageText,
                            user_id: userId  // Key: pass real user ID
                        }),
                    });

                    if (!response.ok) {
                        const errorText = await response.text();
                        console.error("Python Backend Error:", errorText);
                        let detail = errorText;
                        try {
                            detail = JSON.parse(errorText).detail ?? errorText;
                        } catch {}
                        throw new Error(`Backend ${response.status}: ${detail}`);
                    }

                    const data = await response.json();
                    const replyText = data.reply || "(No response from AI, please try again later)";

                    // Generate a unique ID for this message
                    const messageId = crypto.randomUUID();

                    // Start text stream
                    writer.write({
                        type: "text-start",
                        id: messageId,
                    });

                    // Write the text to the stream character by character
                    for (const char of replyText) {
                        writer.write({
                            type: "text-delta",
                            delta: char,
                            id: messageId,
                        });
                        // Small delay to make streaming visible (optional)
                        await new Promise((resolve) => setTimeout(resolve, 10));
                    }

                    // End text stream
                    writer.write({
                        type: "text-end",
                        id: messageId,
                    });
                } catch (error) {
                    console.error("Error in stream execute:", error);
                    const errorMessage = error instanceof Error ? error.message : String(error);
                    const messageId = crypto.randomUUID();
                    writer.write({ type: "text-start", id: messageId });
                    writer.write({
                        type: "text-delta",
                        delta: `⚠️ 發生錯誤：${errorMessage}`,
                        id: messageId,
                    });
                    writer.write({ type: "text-end", id: messageId });
                }
            },
        });

        return createUIMessageStreamResponse({ stream });
    } catch (error) {
        console.error("Error:", error);
        return new Response(JSON.stringify({ error: "Internal Server Error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
}
