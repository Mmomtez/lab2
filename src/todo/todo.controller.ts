import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
} from "@nestjs/common";
import { TodoService } from "./todo.service";
import { CreateTodoDto } from "./dto/create-todo.dto";
import { UpdateTodoDto } from "./dto/update-todo.dto";
import { StatusEnum } from "./entities/status.enum";

@Controller("todo")
export class TodoController {
  constructor(private readonly todoService: TodoService) {}

  @Post()
  create(@Body() createTodoDto: CreateTodoDto) {
    return this.todoService.create(createTodoDto);
  }

  @Get(":id")
  async getTodoById(@Param("id", ParseIntPipe) id: number) {
    return await this.todoService.findOneById(id);
  }

  @Get("status/count")
  async getTodosByStatus() {
    const statusCount = await this.todoService.countTodosByStatus();
    return statusCount;
  }

  @Get()
  async getTodos(
    @Query("search") search?: string,
    @Query("status") status?: StatusEnum,
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 10
  ) {
    return this.todoService.findAll_NDS(search, status, page, limit);
  }

  @Post("add")
  async addTodo(@Body() createTodoDto: CreateTodoDto) {
    return await this.todoService.addTodo(createTodoDto);
  }

  @Patch(":id")
  async updateTodo(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateTodoDto: UpdateTodoDto
  ) {
    return await this.todoService.updateTodo(id, updateTodoDto);
  }

  @Delete(":id")
  async deleteTodo(@Param("id", ParseIntPipe) id: number) {
    return await this.todoService.deleteTodo(id);
  }

  @Delete(":id/soft")
  async softDeleteTodo(@Param("id", ParseIntPipe) id: number) {
    await this.todoService.softDelete(id);
    return {
      message: `Todo avec l'id "${id}" a été supprimé de manière réversible`,
    };
  }

  @Patch(":id/restore")
  async restoreTodo(@Param("id", ParseIntPipe) id: number) {
    await this.todoService.restoreTodo(id);
    return { message: `Todo avec l'id "${id}" a été restauré` };
  }
}
