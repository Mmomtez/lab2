import { Column, DeleteDateColumn, UpdateDateColumn } from "typeorm";

export abstract class BaseEntity {
  @Column({ type: "timestamp", update: false })
  createdAt: Date;

  @UpdateDateColumn({ nullable: true })
  updatedAt: Date;

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}
