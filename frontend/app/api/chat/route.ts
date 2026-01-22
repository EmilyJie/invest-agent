import { createUIMessageStream, createUIMessageStreamResponse, type UIMessage } from "ai";

export async function POST(req: Request) {
    try {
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

                    // Call Python backend
                    const response = await fetch(`${backendUrl}/api/chat`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                            message: lastMessageText,
                        }),
                    });

                    if (!response.ok) {
                        const errorText = await response.text();
                        console.error("Python Backend Error:", errorText);
                        throw new Error(`Backend Error: ${response.status}`);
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
                    writer.write({
                        type: "error",
                        errorText: "Sorry, an error occurred while processing your request.",
                    });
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
