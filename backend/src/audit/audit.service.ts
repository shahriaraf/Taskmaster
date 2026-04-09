import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog, AuditAction } from './audit-log.entity';

export interface CreateAuditDto {
  actorId: string;
  actorName: string;
  action: AuditAction;
  taskId?: string;
  taskTitle?: string;
  before?: Record<string, any>;
  after?: Record<string, any>;
}

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private auditRepository: Repository<AuditLog>,
  ) {}

  async log(dto: CreateAuditDto): Promise<void> {
    const entry = this.auditRepository.create(dto);
    await this.auditRepository.save(entry);
  }

  async findAll(page = 1, limit = 50): Promise<{ data: AuditLog[]; total: number }> {
    const [data, total] = await this.auditRepository.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total };
  }
}
