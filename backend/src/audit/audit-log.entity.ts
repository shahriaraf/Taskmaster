import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum AuditAction {
  TASK_CREATED = 'TASK_CREATED',
  TASK_UPDATED = 'TASK_UPDATED',
  TASK_DELETED = 'TASK_DELETED',
  STATUS_CHANGED = 'STATUS_CHANGED',
  ASSIGNMENT_CHANGED = 'ASSIGNMENT_CHANGED',
}

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty()
  id: string;

  @Column()
  @ApiProperty()
  actorId: string;

  @Column()
  @ApiProperty()
  actorName: string;

  @Column({ type: 'enum', enum: AuditAction })
  @ApiProperty({ enum: AuditAction })
  action: AuditAction;

  @Column({ nullable: true })
  @ApiProperty()
  taskId: string;

  @Column({ nullable: true })
  @ApiProperty()
  taskTitle: string;

  @Column({ type: 'jsonb', nullable: true })
  @ApiProperty()
  before: Record<string, any>;

  @Column({ type: 'jsonb', nullable: true })
  @ApiProperty()
  after: Record<string, any>;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;
}
