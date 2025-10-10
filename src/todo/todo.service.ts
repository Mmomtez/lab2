import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import { CreateTodoDto } from "./dto/create-todo.dto";
import { UpdateTodoDto } from "./dto/update-todo.dto";
import { TodoEntity } from "./entities/todo.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, IsNull } from "typeorm";
import { StatusEnum } from "./entities/status.enum";

@Injectable()
export class TodoService {
  constructor(
    @InjectRepository(TodoEntity)
    private todoRepository: Repository<TodoEntity>
  ) {}

  create(createTodoDto: CreateTodoDto): Promise<TodoEntity> {
    const newTodo = this.todoRepository.create(createTodoDto);
    return this.todoRepository.save(newTodo);
  }

  async addTodo(createTodoDto: CreateTodoDto): Promise<TodoEntity> {
    try {
      const existingTodo = await this.todoRepository.findOne({
        where: { name: createTodoDto.name },
      });

      if (existingTodo) {
        throw new BadRequestException(
          `Todo with name "${createTodoDto.name}" already exists`
        );
      }

      const newTodo = this.todoRepository.create({
        ...createTodoDto,
        status: StatusEnum.PENDING,
      });

      const savedTodo = await this.todoRepository.save(newTodo);

      if (!savedTodo) {
        throw new InternalServerErrorException("Failed to create todo");
      }

      return savedTodo;
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      console.error("Error while creating todo:", error);
      throw new InternalServerErrorException(
        "An error occurred while creating the todo"
      );
    }
  }

  async updateTodo(
    id: number,
    updateTodoDto: UpdateTodoDto
  ): Promise<TodoEntity> {
    const todo = await this.todoRepository.findOne({ where: { id } });
    if (!todo) {
      throw new BadRequestException(`Todo with id "${id}" not found`);
    }

    const updatedTodo = this.todoRepository.merge(todo, updateTodoDto);
    return this.todoRepository.save(updatedTodo);
  }

  async deleteTodo(id: number) {
    const todo = await this.todoRepository.findOne({ where: { id } });
    if (!todo) {
      throw new BadRequestException(`Todo with id "${id}" not found`);
    }

    await this.todoRepository.delete(id);
    return { message: `Todo with id "${id}" has been deleted` };
  }

  async softDelete(id: number): Promise<void> {
    const todo = await this.todoRepository.findOne({ where: { id } });
    if (!todo) {
      throw new BadRequestException("Todo non trouvé");
    }

    await this.todoRepository.softDelete(id);
  }

  async restoreTodo(id: number): Promise<void> {
    const todo = await this.todoRepository.findOne({
      where: { id },
      withDeleted: true, // Include soft-deleted records
    });

    if (!todo) {
      throw new BadRequestException("Todo non trouvé");
    }

    if (!todo.deletedAt) {
      throw new BadRequestException("Ce Todo n'a pas été supprimé");
    }

    todo.deletedAt = null; // Reset the `deletedAt` field
    await this.todoRepository.save(todo);
  }

  async countTodosByStatus(): Promise<Record<StatusEnum, number>> {
    const counts: Record<StatusEnum, number> = {} as Record<StatusEnum, number>;

    // Loop through each status in the enum
    for (const status of Object.values(StatusEnum)) {
      counts[status] = await this.todoRepository.count({
        where: {
          status,
          deletedAt: IsNull(), // ignore soft-deleted todos
        },
      });
    }

    return counts;
  }

  async findOneById(id: number): Promise<TodoEntity> {
    const todo = await this.todoRepository.findOne({ where: { id } });
    if (!todo) {
      throw new BadRequestException(`Todo with id "${id}" not found`);
    }
    return todo;
  }

  async findAll_NDS(
    search?: string,
    status?: StatusEnum,
    page: number = 1,
    limit: number = 10
  ): Promise<{
    data: TodoEntity[];
    total: number;
    page: number;
    limit: number;
  }> {
    const query = this.todoRepository.createQueryBuilder("todo");

    // Filter by search string in name or description
    if (search) {
      query.andWhere(
        "todo.name ILIKE :search OR todo.description ILIKE :search",
        { search: `%${search}%` } // % for "contains"
      );
    }

    // Filter by status
    if (status) {
      query.andWhere("todo.status = :status", { status });
    }

    // Pagination
    query.skip((page - 1) * limit).take(limit);

    // Get data and total count
    const [data, total] = await query.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
    };
  }
}
