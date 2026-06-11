import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar" })
  name!: string;

  @Column({ type: "varchar", unique: true })
  email!: string;

  @Column({ type: "varchar" })
  password!: string;

  @Column({ type: "boolean", default: false })
  isActive!: boolean;

  @Column({ type: "varchar", nullable: true })
  otpHash!: string | null;

  @Column({ type: "timestamp", nullable: true })
  otpExpiresAt!: Date | null;

  @Column({ type: "varchar", nullable: true })
  stripeCustomerId!: string | null;

  @Column({ type: "varchar", nullable: true })
  stripeSubscriptionId!: string | null;

  @Column({ type: "varchar", nullable: true })
  stripePriceId!: string | null;

  @Column({ type: "varchar", default: "inactive" })
  subscriptionStatus!: string;

  @Column({ type: "timestamp", nullable: true })
  subscriptionCurrentPeriodEnd!: Date | null;
}
