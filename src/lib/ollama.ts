import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

/**
 * Helper to read file as Base64 (Web & Native compatible)
 */
async function readFileAsBase64(uri: string): Promise<string> {
    if (Platform.OS === 'web') {
        try {
            const response = await fetch(uri);
            const blob = await response.blob();
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const result = reader.result as string;
                    // Remove "data:application/pdf;base64," header
                    const base64 = result.includes(',') ? result.split(',')[1] : result;
                    resolve(base64);
                };
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
        } catch (e) {
            console.error('Error reading web file:', e);
            throw e;
        }
    } else {
        return await FileSystem.readAsStringAsync(uri, {
            encoding: 'base64',
        });
    }
}

interface TicketAIResult {
    category: string;
    amount: number | null;
    date: string | null;
    merchant: string | null;
    confidence: number;
    rawResponse: string;
}

interface OllamaResponse {
    model: string;
    response: string;
    done: boolean;
}

/**
 * Ollama API Client for Qwen8-VL
 * 
 * Sends ticket images to a local Ollama server running
 * the Qwen8-VL vision-language model for expense classification.
 */

const DEFAULT_OLLAMA_URL = 'http://localhost:11434';
const TIMEOUT_MS = 60000; // 60 second timeout for AI processing

/**
 * Process a ticket image using Ollama vision model
 * 
 * Supported vision models:
 * - qwen2-vl:7b (default, recommended)
 * - llava:7b
 * - bakllava
 * 
 * Note: Text-only models like qwen3 cannot process images.
 * 
 * @param imageUri - Local URI of the ticket image
 * @param serverUrl - Ollama server URL (default: localhost:11434)
 * @param model - Vision model name (default: qwen2-vl:7b)
 * @returns Parsed ticket data with category, amount, date, and merchant
 * 
 * @example
 * const result = await processTicketWithOllama(imageUri, 'http://192.168.1.100:11434', 'qwen2-vl:7b');
 * console.log(result.category, result.amount);
 */
export async function processTicketWithOllama(
    imageUri: string,
    serverUrl: string = DEFAULT_OLLAMA_URL,
    model: string = 'qwen2-vl:7b'
): Promise<TicketAIResult> {
    try {
        // Read image and convert to base64 using the cross-platform helper
        const base64Image = await readFileAsBase64(imageUri);

        // Prepare the prompt for expense classification
        const prompt = `Analyze this receipt/ticket image and extract the following information in JSON format:
{
  "category": "one of: food, transport, entertainment, utilities, healthcare, shopping, education, travel, subscriptions, other",
  "amount": total amount as number (without currency symbol),
  "date": date in ISO format (YYYY-MM-DD) if visible,
  "merchant": store or business name if visible
}

Be precise and only include information you can clearly read. If you cannot determine a field, use null.
IMPORTANT: Return ONLY raw JSON. Do not use Markdown, code blocks, or explanations. Start with { and end with }.`;

        // Create abort controller for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

        // Send request to Ollama
        const response = await fetch(`${serverUrl}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model, // Use the configurable model
                prompt,
                images: [base64Image],
                stream: false,
                options: {
                    temperature: 0.1, // Low temperature for more deterministic output
                },
            }),
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            console.error('Ollama Error Status:', response.status);
            throw new Error(`Ollama server error: ${response.status}`);
        }

        const data: OllamaResponse = await response.json();
        console.log('🤖 Raw Ollama Response:', data.response);

        // Parse the AI response
        return parseOllamaResponse(data.response);
    } catch (error) {
        console.error('❌ Ollama Processing Error:', error);
        if (error instanceof Error && error.name === 'AbortError') {
            throw new Error('Ollama request timed out. Please check your server connection.');
        }
        throw error;
    }
}

/**
 * Parse the raw Ollama response and extract structured data
 */
function parseOllamaResponse(response: string): TicketAIResult {
    try {
        // Clean response (remove markdown code blocks if any)
        const cleanResponse = response.replace(/```json/g, '').replace(/```/g, '').trim();

        // Try to extract JSON from the response
        const jsonMatch = cleanResponse.match(/\{[\s\S]*?\}/);

        if (jsonMatch) {
            try {
                const parsed = JSON.parse(jsonMatch[0]);
                console.log('✅ Parsed JSON:', parsed);

                return {
                    category: normalizeCategory(parsed.category),
                    amount: typeof parsed.amount === 'number' ? parsed.amount : parseAmount(parsed.amount),
                    date: parsed.date || null,
                    merchant: parsed.merchant || null,
                    confidence: 0.8,
                    rawResponse: response,
                };
            } catch (e) {
                console.warn('⚠️ JSON parse error:', e);
            }
        }

        console.warn('⚠️ No valid JSON found, falling back to text extraction');

        // Fallback: try to extract data manually
        return {
            category: 'other',
            amount: extractAmountFromText(response),
            date: null,
            merchant: null,
            confidence: 0.3,
            rawResponse: response,
        };
    } catch (err) {
        console.error('❌ Fatal parsing error:', err);
        return {
            category: 'other',
            amount: null,
            date: null,
            merchant: null,
            confidence: 0.1,
            rawResponse: response,
        };
    }
}

/**
 * Normalize category to match our predefined categories
 */
function normalizeCategory(category: string | undefined): string {
    if (!category) return 'other';

    const normalized = category.toLowerCase().trim();
    const validCategories = [
        'food', 'transport', 'entertainment', 'utilities',
        'healthcare', 'shopping', 'education', 'travel',
        'subscriptions', 'other'
    ];

    // Direct match
    if (validCategories.includes(normalized)) {
        return normalized;
    }

    // Common aliases
    const aliases: Record<string, string> = {
        'restaurant': 'food',
        'grocery': 'food',
        'groceries': 'food',
        'cafe': 'food',
        'dining': 'food',
        'taxi': 'transport',
        'uber': 'transport',
        'gas': 'transport',
        'fuel': 'transport',
        'pharmacy': 'healthcare',
        'doctor': 'healthcare',
        'hospital': 'healthcare',
        'movie': 'entertainment',
        'cinema': 'entertainment',
        'clothes': 'shopping',
        'clothing': 'shopping',
        'electronics': 'shopping',
        'hotel': 'travel',
        'flight': 'travel',
        'airbnb': 'travel',
    };

    return aliases[normalized] || 'other';
}

/**
 * Parse amount string to number
 */
function parseAmount(amount: string | null | undefined): number | null {
    if (!amount) return null;

    // Remove currency symbols and format
    const cleaned = amount.toString().replace(/[^0-9.,]/g, '');

    // Handle different decimal separators
    const normalized = cleaned.replace(',', '.');
    const parsed = parseFloat(normalized);

    return isNaN(parsed) ? null : parsed;
}

/**
 * Try to extract amount from unstructured text
 */
function extractAmountFromText(text: string): number | null {
    // Look for common price patterns
    const patterns = [
        /total[:\s]*\$?([\d,.]+)/i,
        /amount[:\s]*\$?([\d,.]+)/i,
        /\$\s*([\d,.]+)/,
        /([\d,.]+)\s*(?:USD|EUR|MXN)/i,
    ];

    for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) {
            return parseAmount(match[1]);
        }
    }

    return null;
}

/**
 * Check if Ollama server is available
 */
export async function checkOllamaConnection(serverUrl: string = DEFAULT_OLLAMA_URL): Promise<boolean> {
    try {
        const response = await fetch(`${serverUrl}/api/tags`, {
            method: 'GET',
        });
        return response.ok;
    } catch {
        return false;
    }
}

/**
 * Get available models from Ollama server
 */
export async function getOllamaModels(serverUrl: string = DEFAULT_OLLAMA_URL): Promise<string[]> {
    try {
        const response = await fetch(`${serverUrl}/api/tags`);
        if (!response.ok) return [];

        const data = await response.json();
        return data.models?.map((m: { name: string }) => m.name) || [];
    } catch {
        return [];
    }
}

/**
 * Process a PDF document using Ollama with text extraction
 */
export async function processPdfWithOllama(
    pdfUri: string,
    serverUrl: string = DEFAULT_OLLAMA_URL,
    model: string = 'qwen2.5:7b'
): Promise<TicketAIResult> {
    try {
        // Attempt to extract text from the PDF
        // This is a basic extraction for digital receipts
        let extractedText = '';
        try {
            const base64 = await readFileAsBase64(pdfUri);

            // Convert to binary string using the polyfilled Buffer
            const binary = Buffer.from(base64, 'base64').toString('binary');

            // Extract text content (strings inside parentheses)
            // This captures (Text) format common in PDFs
            const matches = binary.match(/\(([\s\S]*?)\)/g);
            if (matches) {
                extractedText = matches
                    .map(m => m.slice(1, -1).replace(/\\/g, '')) // Remove brackets and escapes
                    .join(' ')
                    .replace(/\s+/g, ' ') // Normalize spaces
                    .slice(0, 4000); // Limit length
            }
        } catch (e) {
            console.warn('Failed to extract PDF text:', e);
        }

        const prompt = `Analyze this receipt/invoice text extracted from a PDF and extract the following information in JSON format:
{
  "category": "one of: food, transport, entertainment, utilities, healthcare, shopping, education, travel, subscriptions, other",
  "amount": total amount as number (without currency symbol),
  "date": date in ISO format (YYYY-MM-DD) if found,
  "merchant": store or business name
}

EXTRACTED TEXT START:
${extractedText || "No readable text found. Please infer from context if possible or return nulls."}
EXTRACTED TEXT END

Be precise. If you cannot find a value, use null.
IMPORTANT: Return ONLY raw JSON. Do not use Markdown, code blocks, or explanations. Start with { and end with }.`;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

        // Use a text model for PDFs (not vision model)
        const textModel = model.includes('-vl') ? 'qwen2.5:7b' : model;

        const response = await fetch(`${serverUrl}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: textModel,
                prompt,
                stream: false,
                options: {
                    temperature: 0.1,
                },
            }),
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            console.error('Ollama Error Status:', response.status);
            throw new Error(`Ollama server error: ${response.status}`);
        }

        const data: OllamaResponse = await response.json();
        console.log('🤖 Raw Ollama Response:', data.response);

        // Parse the response
        const result = parseOllamaResponse(data.response);

        return {
            ...result,
            rawResponse: data.response,
            // Higher confidence if we actually extracted text, very low if not (likely scanned image)
            confidence: extractedText.length > 50 ? 0.7 : 0.1,
        };
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            throw new Error('Ollama request timed out. Please check your server connection.');
        }
        throw error;
    }
}
