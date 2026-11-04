import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { validateEnv } from "./common/config/env.schema";
import { HealthModule } from "./health/health.module";
import { AnalyticsModule } from "./modules/analytics";
import { AuditModule } from "./modules/audit";
import { AuthModule } from "./modules/auth/auth.module";
import { CreditModule } from "./modules/credit";
import { DatabaseModule } from "./modules/database";
import { InventoryModule } from "./modules/inventory";
import { MenuModule } from "./modules/menu";
import { OrdersModule } from "./modules/orders";
import { PaymentsModule } from "./modules/payments";
import { ProcurementModule } from "./modules/procurement";
import { StaffModule } from "./modules/staff";
import { SupportModule } from "./modules/support";
import { UsersModule } from "./modules/users/users.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env", "../../.env", "../.env"],
      validate: validateEnv,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 30,
      },
    ]),
    DatabaseModule,
    AuditModule,
    UsersModule,
    AuthModule,
    MenuModule,
    OrdersModule,
    PaymentsModule,
    InventoryModule,
    ProcurementModule,
    CreditModule,
    SupportModule,
    StaffModule,
    AnalyticsModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
