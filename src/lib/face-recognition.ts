/**
 * Face Recognition API client.
 * Protocols for communicating with the Django proxy.
 */

export interface FaceMatchResult {
    matched: boolean;
    faceDetected: boolean;
    employeeId?: string;
    employeeName?: string;
    department?: string;
    similarity?: number;
    reason?: 'no-face-detected' | 'no-match' | 'low-confidence' | 'employee-not-found';
}

export interface EnrollmentResult {
    enrolled: boolean;
    employeeId?: string;
    employeeName?: string;
    imageId?: string;
    detail?: string;
}

/**
 * Convert a data URL (base64) to a Blob.
 */
async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
    const res = await fetch(dataUrl);
    return await res.blob();
}

/**
 * Identify a person from a face image.
 */
export async function recognizeFace(
    serverUrl: string,
    apiKey: string,
    imageData: string
): Promise<FaceMatchResult> {
    try {
        const blob = await dataUrlToBlob(imageData);
        const formData = new FormData();
        formData.append('file', blob, 'recognition_capture.jpg');

        const response = await fetch(`${serverUrl}/api/hr/attendance/integrations/faces/recognize`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`
            },
            body: formData
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || 'Service error');
        }

        return await response.json();
    } catch (error) {
        console.error('Recognition error:', error);
        return { matched: false, faceDetected: false };
    }
}

/**
 * Enroll a face signature for an employee.
 */
export async function enrollFace(
    serverUrl: string,
    apiKey: string,
    employeeId: string,
    imageData: string
): Promise<EnrollmentResult> {
    try {
        const blob = await dataUrlToBlob(imageData);
        const formData = new FormData();
        formData.append('file', blob, 'enroll_capture.jpg');

        const response = await fetch(`${serverUrl}/api/hr/attendance/integrations/faces/enroll/${employeeId}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`
            },
            body: formData
        });

        const data = await response.json();
        if (!response.ok) {
            return { enrolled: false, detail: data.detail || 'Enrollment failed' };
        }

        return data;
    } catch (error) {
        console.error('Enrollment error:', error);
        return { enrolled: false, detail: 'Network error or service unavailable' };
    }
}
