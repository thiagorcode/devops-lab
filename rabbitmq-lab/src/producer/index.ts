import { randomUUID } from 'node:crypto';
import { connectRabbitMQ, EXCHANGE, ROUTING_KEY } from '../config/rabbitmq.js';
import type { TransferCreated } from '../contracts/transfer-created.ts';

async function main() {
  const { connection, channel } = await connectRabbitMQ();

  const event: TransferCreated = {
    eventId: randomUUID(),
    eventType: 'transfer.created',
    occurredAt: new Date().toISOString(),

    data: {
      transferId: randomUUID(),
      sourceAccountId: 'account-002',
      destinationAccountId: 'account-002',
      amount: 120.5,
      currency: 'BRL',
    },
  };

  // const published = channel.publish(
  //   EXCHANGE,
  //   ROUTING_KEY,
  //   Buffer.from(JSON.stringify(event)),
  //   {
  //     contentType: 'application/json',
  //     persistent: true,
  //     messageId: event.eventId,
  //     timestamp: Date.now(),
  //     mandatory: true,
  //   },
  // );
  console.log('Mensagem enviada:', event);
  // console.log('Buffer disponível:', published);
  const publishedTypeIncorrect = channel.publish(
    EXCHANGE,
    'transfer.completed',
    Buffer.from(JSON.stringify({ ...event, eventType: 'transfer.completed' })),
    {
      contentType: 'application/json',
      persistent: true,
      messageId: event.eventId,
      timestamp: Date.now(),
      mandatory: true,
    },
  );

  console.log('Mensagem enviada:', event);
  console.log(
    'publishedTypeIncorrect - Buffer disponível:',
    publishedTypeIncorrect,
  );

  await channel.close();
  await connection.close();
}

main().catch((error) => {
  console.error('Producer error:', error);
  process.exitCode = 1;
});
