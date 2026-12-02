import amqp from 'amqplib';
import 'dotenv/config';

const RABBITMQ_URL = process.env.RABBITMQ_URL;

export const EXCHANGE = 'payments.exchange';
export const QUEUE = 'payments.created';
export const ROUTING_KEY = 'transfer.created';

export async function connectRabbitMQ() {
  if (!RABBITMQ_URL) {
    throw new Error('RABBITMQ_URL não configurada');
  }
  const connection = await amqp.connect(RABBITMQ_URL);

  connection.on('error', (error) => {
    console.error('RabbitMQ connection error:', error);
  });

  connection.on('close', () => {
    console.error('RabbitMQ connection closed');
  });

  const channel = await connection.createChannel();

  await channel.assertExchange(EXCHANGE, 'direct', {
    durable: true,
  });

  await channel.assertQueue(QUEUE, {
    durable: true,
  });

  await channel.bindQueue(QUEUE, EXCHANGE, ROUTING_KEY);

  return { connection, channel };
}
