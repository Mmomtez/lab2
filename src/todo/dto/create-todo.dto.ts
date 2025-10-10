import { IsNotEmpty, IsString, Min, MinLength } from "class-validator";
import { ERROR_MESSAGES } from "src/errors/error-messagez";

export class CreateTodoDto {
  @IsString()
  @IsNotEmpty({ message: ERROR_MESSAGES.NAME_REQUIRED })
  @MinLength(3, { message: ERROR_MESSAGES.NAME_MIN_LENGTH })
  @MinLength(10, { message: ERROR_MESSAGES.NAME_MAX_LENGTH })
  name: string;

  @IsString()
  @IsNotEmpty({ message: ERROR_MESSAGES.DESCRIPTION_REQUIRED })
  @MinLength(10, { message: ERROR_MESSAGES.DESCRIPTION_MIN_LENGTH })
  description: string;
}
