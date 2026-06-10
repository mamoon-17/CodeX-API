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
}
