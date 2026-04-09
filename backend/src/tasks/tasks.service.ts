import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task, TaskStatus } from './task.entity';
import { CreateTaskDto, UpdateTaskDto, UpdateStatusDto } from './task.dto';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../audit/audit-log.entity';
import { User } from '../users/user.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    private auditService: AuditService,
  ) {}

  private toSnapshot(task: Task): Record<string, any> {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      assignedUserId: task.assignedUserId,
      assignedUserName: task.assignedUser?.name ?? null,
    };
  }

  async findAll(): Promise<Task[]> {
    return this.tasksRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findMyTasks(userId: string): Promise<Task[]> {
    return this.tasksRepository.find({
      where: { assignedUserId: userId },
      order: { updatedAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id } });
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    return task;
  }

  async create(dto: CreateTaskDto, actor: User): Promise<Task> {
    const task = this.tasksRepository.create({
      ...dto,
      status: TaskStatus.PENDING,
    });
    const saved = await this.tasksRepository.save(task);
    const full = await this.findOne(saved.id);

    await this.auditService.log({
      actorId: actor.id,
      actorName: actor.name,
      action: AuditAction.TASK_CREATED,
      taskId: full.id,
      taskTitle: full.title,
      before: null,
      after: this.toSnapshot(full),
    });

    return full;
  }

  async update(id: string, dto: UpdateTaskDto, actor: User): Promise<Task> {
    const task = await this.findOne(id);
    const before = this.toSnapshot(task);

    const statusChanged = dto.status && dto.status !== task.status;
    const assignmentChanged =
      dto.assignedUserId !== undefined &&
      dto.assignedUserId !== task.assignedUserId;

    Object.assign(task, dto);
    const saved = await this.tasksRepository.save(task);
    const full = await this.findOne(saved.id);
    const after = this.toSnapshot(full);

    // Log the general update
    await this.auditService.log({
      actorId: actor.id,
      actorName: actor.name,
      action: AuditAction.TASK_UPDATED,
      taskId: full.id,
      taskTitle: full.title,
      before,
      after,
    });

    // Log specific sub-actions for better traceability
    if (statusChanged) {
      await this.auditService.log({
        actorId: actor.id,
        actorName: actor.name,
        action: AuditAction.STATUS_CHANGED,
        taskId: full.id,
        taskTitle: full.title,
        before: { status: before.status },
        after: { status: after.status },
      });
    }

    if (assignmentChanged) {
      await this.auditService.log({
        actorId: actor.id,
        actorName: actor.name,
        action: AuditAction.ASSIGNMENT_CHANGED,
        taskId: full.id,
        taskTitle: full.title,
        before: { assignedUserId: before.assignedUserId, assignedUserName: before.assignedUserName },
        after: { assignedUserId: after.assignedUserId, assignedUserName: after.assignedUserName },
      });
    }

    return full;
  }

  async updateStatus(id: string, dto: UpdateStatusDto, actor: User): Promise<Task> {
    const task = await this.findOne(id);

    if (task.assignedUserId !== actor.id) {
      throw new ForbiddenException('You can only update your own tasks');
    }

    const before = this.toSnapshot(task);
    task.status = dto.status;
    const saved = await this.tasksRepository.save(task);
    const full = await this.findOne(saved.id);
    const after = this.toSnapshot(full);

    await this.auditService.log({
      actorId: actor.id,
      actorName: actor.name,
      action: AuditAction.STATUS_CHANGED,
      taskId: full.id,
      taskTitle: full.title,
      before: { status: before.status },
      after: { status: after.status },
    });

    return full;
  }

  async remove(id: string, actor: User): Promise<void> {
    const task = await this.findOne(id);
    const snapshot = this.toSnapshot(task);

    await this.tasksRepository.remove(task);

    await this.auditService.log({
      actorId: actor.id,
      actorName: actor.name,
      action: AuditAction.TASK_DELETED,
      taskId: id,
      taskTitle: snapshot.title,
      before: snapshot,
      after: null,
    });
  }
}
