export function buildResponse<T> (statusCode: number, body: T, headers?: { [key: string]: string }) {
    return {
        statusCode,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            ...headers
        },
        body: JSON.stringify(body)
    };
}

export type HandlerResponse = ReturnType<typeof buildResponse>;