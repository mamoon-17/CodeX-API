import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("stripe_webhook_events")
export class StripeWebhookEvent {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", unique: true })
  eventId!: string;

  @Column({ type: "varchar" })
  eventType!: string;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  processedAt!: Date;
}
