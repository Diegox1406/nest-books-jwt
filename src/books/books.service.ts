import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBookDto) {
    const { userId, ...data } = dto;
    if (typeof userId !== 'number' || Number.isNaN(userId)) {
      throw new BadRequestException('userId must be a valid number');
    }
    return this.prisma.book.create({
      data: {
        ...data,
        user: { connect: { id: userId } },
      },
    });
  }

  async findAll() {
    return this.prisma.book.findMany();
  }

  private parseId(id: string) {
    const parsed = Number(id);
    if (Number.isNaN(parsed)) throw new BadRequestException('Invalid id format');
    return parsed;
  }

  async findOne(id: string) {
    const bookId = this.parseId(id);
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) throw new NotFoundException(`Book with id ${id} not found`);
    return book;
  }

  async update(id: string, dto: UpdateBookDto) {
    const bookId = this.parseId(id);
    try {
      return await this.prisma.book.update({ where: { id: bookId }, data: dto });
    } catch {
      throw new NotFoundException(`Book with id ${id} not found`);
    }
  }

  async remove(id: string) {
    const bookId = this.parseId(id);
    try {
      await this.prisma.book.delete({ where: { id: bookId } });
    } catch {
      throw new NotFoundException(`Book with id ${id} not found`);
    }
  }
}
