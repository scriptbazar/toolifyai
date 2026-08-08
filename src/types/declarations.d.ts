declare module 'react-signature-canvas' {
  import { Component } from 'react';
  export default class SignatureCanvas extends Component<any, any> {
    clear(): void;
    toDataURL(type?: string, encoderOptions?: number): string;
    fromDataURL(dataURL: string, options?: any): void;
    isEmpty(): boolean;
    getCanvas(): HTMLCanvasElement;
    getTrimmedCanvas(): HTMLCanvasElement;
  }
}

declare module 'wav';
declare module '@paypal/checkout-server-sdk';
