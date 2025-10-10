import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";
import { StatusEnum } from "../entities/status.enum";
import { ERROR_MESSAGES } from "src/errors/error-messagez";

export class UpdateTodoDto {
  @IsOptional()
  @IsString({ message: ERROR_MESSAGES.NAME_REQUIRED })
  @MinLength(3, { message: ERROR_MESSAGES.NAME_MIN_LENGTH })
  @MaxLength(10, { message: ERROR_MESSAGES.NAME_MAX_LENGTH })
  name?: string;

  @IsOptional()
  @IsString({ message: ERROR_MESSAGES.DESCRIPTION_REQUIRED })
  @MinLength(10, { message: ERROR_MESSAGES.DESCRIPTION_MIN_LENGTH })
  description?: string;

  @IsOptional()
  @IsEnum(StatusEnum, {
    message: ERROR_MESSAGES.STATUS_ENUM
  })
  status?: StatusEnum;
}
