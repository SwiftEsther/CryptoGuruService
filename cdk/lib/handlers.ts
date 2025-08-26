import { API_GATEWAY_GET_GAME_STATE, API_GATEWAY_SUBMIT_GUESS } from "./utils/constants";

export interface HandlerProps {
    readonly functionName: string;
    readonly endpoint: string;
    readonly method: HttpMethod;
}

export enum HttpMethod {
    GET = 'GET',
    POST = 'POST',
    PUT = 'PUT',
    DELETE = 'DELETE'
}

export const Handlers: HandlerProps[] = [
    {
        functionName: API_GATEWAY_SUBMIT_GUESS,
        endpoint: '/submit-guess',
        method: HttpMethod.POST
    },
    {
        functionName: API_GATEWAY_GET_GAME_STATE,
        endpoint: '/game-state',
        method: HttpMethod.GET
    },
    {
        functionName: 'getBtcPrice',
        endpoint: '/btc-price',
        method: HttpMethod.GET
    },
    {
        functionName: 'signUpUser',
        endpoint: '/signup',
        method: HttpMethod.POST
    },
    {
        functionName: 'signInUser',
        endpoint: '/signin',
        method: HttpMethod.POST
    }
];