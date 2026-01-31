/**
 * Generates a unique ID for a file using SHA-256 (replaces legacy MD5)
 */
export async function generateFileId(file: File): Promise<string> {
    const data = `${file.name}${file.size}${file.lastModified}`;
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}
