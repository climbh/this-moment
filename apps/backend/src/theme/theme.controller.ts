import {
  Controller,
  Get,
  UseGuards,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import { ThemeService } from './theme.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('theme')
export class ThemeController {
  constructor(private readonly themeService: ThemeService) {}

  @Get()
  @UseGuards(AuthGuard('jwt'))
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
  ) {
    return this.themeService.findAll(page, limit, search);
  }

  @Get('today')
  @UseGuards(AuthGuard('jwt'))
  getTodayTheme() {
    return this.themeService.getTodayTheme();
  }
}
