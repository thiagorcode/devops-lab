import { connectRabbitMQ, QUEUE } from '../config/rabbitmq.js';

import type { TransferCreated } from '../contracts/transfer-created.ts';

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function processTransfer(event: TransferCreated) {
  console.log('Iniciando processamento:', event.eventId);

  // Simula uma operação demorada.
  await sleep(10000);

  console.log('Transferência processada:', event.data.transferId);
}

async function main() {
  const { connection, channel } = await connectRabbitMQ();

  // Não vamos aceitar mensagens sem confirmação manual.
  await channel.prefetch(1);

  const { consumerTag } = await channel.consume(
    QUEUE,
    async (message) => {
      if (!message) return;

      console.log('Mensagem recebida');
      console.log('Redelivery:', message.fields.redelivered);

      try {
        const event = JSON.parse(message.content.toString()) as TransferCreated;

        await processTransfer(event);

        channel.ack(message);

        console.log('ACK enviado:', event.eventId);
      } catch (error) {
        console.error('Erro no processamento:', error);

        channel.nack(message, false, true);
      }
    },
    {
      noAck: false,
    },
  );

  console.log('Consumer aguardando mensagens:', consumerTag);

  const shutdown = async () => {
    console.log('Encerrando consumer...');

    await channel.cancel(consumerTag);
    await channel.close();
    await connection.close();

    process.exit(0);
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

main().catch((error) => {
  console.error('Consumer error:', error);
  process.exitCode = 1;
});
