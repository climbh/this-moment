/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  IsString,
  IsEnum,
  IsOptional,
  IsArray,
  ValidateNested,
  IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum PostType {
  photo = 'photo',
  text = 'text',
  drawing = 'drawing',
}

class PostImageDto {
  @IsString()
  url: string;

  @IsNumber()
  @IsOptional()
  width?: number;

  @IsNumber()
  @IsOptional()
  height?: number;
}

export class CreatePostDto {
  @IsString()
  themeId: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsEnum(PostType)
  type: PostType;

  @IsString()
  @IsOptional()
  location?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PostImageDto)
  @IsOptional()
  images?: PostImageDto[];
}
