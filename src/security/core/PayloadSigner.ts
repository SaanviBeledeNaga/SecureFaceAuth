import QuickCrypto from 'react-native-quick-crypto';

export class PayloadSigner {
  sign(payload: any, secret: string) {
    return QuickCrypto.createHmac('sha256', secret)
      .update(JSON.stringify(payload))
      .digest('hex');
  }
}
export const payloadSigner = new PayloadSigner();
