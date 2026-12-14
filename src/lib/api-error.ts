type ApiErrorBody = {
    error?: string;
    issues?: {
        message: string;
        path: (string | number)[];
    }[];
};

type ApiErrorResult = {
    message: string;
    isValidationError: boolean;
};

export class ApiError extends Error {
    isValidationError: boolean;

    constructor(message: string, isValidationError: boolean) {
        super(message);
        this.isValidationError = isValidationError;
    }
}

export const getApiErrorMessage = async (
    response: Response,
    fallbackMessage: string
): Promise<ApiErrorResult> => {
    try {
        const body: ApiErrorBody = await response.json();

        if (Array.isArray(body.issues) && body.issues.length > 0) {
            return {
                message: body.issues
                    .map((issue) => issue.message)
                    .join("\n"),
                isValidationError: true
            }
        }
        return {
            message: body.error || fallbackMessage,
            isValidationError: false,
        };

    } catch {
        return {
            message: fallbackMessage,
            isValidationError: false
        }
    }
};