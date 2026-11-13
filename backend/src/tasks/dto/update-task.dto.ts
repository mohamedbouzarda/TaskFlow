
import {
  IsString,
  IsOptional,
  IsIn,
  MinLength,
  MaxLength,
  IsDateString,
} from 'class-validator';

export class UpdateTaskDto {
@IsOptional()
@IsString()
@MinLength(3)
@MaxLength(100)
title?: string;

  @IsOptional()
  @IsString()
  @IsIn(['À faire', 'En cours', 'Terminée'])
  status?: string;

@IsOptional()
@IsDateString()
dueDate?: string;

  @IsOptional()
  @IsString()
  @IsIn(['Basse', 'Moyenne', 'Haute'])
  priority?: string;
}
