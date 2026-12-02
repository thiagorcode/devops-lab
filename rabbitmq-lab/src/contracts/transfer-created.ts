export interface TransferCreated {
  eventId: string;
  eventType: 'transfer.created';
  occurredAt: string;

  data: {
    transferId: string;
    sourceAccountId: string;
    destinationAccountId: string;
    amount: number;
    currency: 'BRL';
  };
}
