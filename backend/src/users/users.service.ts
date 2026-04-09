import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from './user.entity';

@Injectable()
export class UsersService implements OnModuleInit {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async onModuleInit() {
    await this.seed();
  }

  private async seed() {
    const predefined = [
      {
        name: 'Admin User',
        email: 'admin@taskman.com',
        password: 'Admin@123',
        role: UserRole.ADMIN,
      },
      {
        name: 'John Doe',
        email: 'john@taskman.com',
        password: 'User@123',
        role: UserRole.USER,
      },
      {
        name: 'Jane Smith',
        email: 'jane@taskman.com',
        password: 'User@123',
        role: UserRole.USER,
      },
    ];

    for (const u of predefined) {
      const exists = await this.usersRepository.findOne({
        where: { email: u.email },
      });
      if (!exists) {
        const hashed = await bcrypt.hash(u.password, 10);
        await this.usersRepository.save(
          this.usersRepository.create({ ...u, password: hashed }),
        );
        this.logger.log(`Seeded user: ${u.email}`);
      }
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .getOne();
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({
      select: ['id', 'name', 'email', 'role', 'createdAt'],
    });
  }

  async findAllUsers(): Promise<User[]> {
    return this.usersRepository.find({
      where: { role: UserRole.USER },
      select: ['id', 'name', 'email'],
    });
  }
}
