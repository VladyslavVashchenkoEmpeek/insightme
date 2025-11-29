import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  // Enable CORS for frontend
  app.enableCors({
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
  });

  const port = process.env.PORT || 3001;
  await app.listen(port);

  logger.log(`🚀 Application is running on: http://localhost:${port}`);
  logger.log(`📊 Instagram API endpoints:`);
  logger.log(`   - POST http://localhost:${port}/instagram/sync`);
  logger.log(`   - GET  http://localhost:${port}/instagram/user-info`);
  logger.log(`   - GET  http://localhost:${port}/posts`);
  logger.log(`   - GET  http://localhost:${port}/posts/stats`);
}
bootstrap();
