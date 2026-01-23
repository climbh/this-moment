import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
  Query,
  Param,
  Headers,
  Delete,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateVisibilityDto } from './dto/update-visibility.dto';
import { JwtAuthGuard } from '../auth/jwt.strategy';
interface RequestWithUser {
  user: {
    userId: string;
    username: string;
  };
}

@Controller('posts')
export class PostsController {
  constructor(
    private readonly postsService: PostsService,
    private readonly jwtService: JwtService,
  ) {}

  @Get()
  findAll(
    @Query('themeId') themeId: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Headers('authorization') authHeader?: string,
  ) {
    const userId = this.getUserIdFromToken(authHeader);
    return this.postsService.findAll(themeId, +page, +limit, userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('saved')
  getSavedPosts(
    @Request() req: RequestWithUser,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('search') search?: string,
  ) {
    return this.postsService.getSavedPosts(
      req.user.userId,
      +page,
      +limit,
      search,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('my/dates')
  getMyPostDates(@Request() req: RequestWithUser) {
    return this.postsService.getMyPostDates(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  getMyPosts(
    @Request() req: RequestWithUser,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('year') year?: string,
    @Query('month') month?: string,
  ) {
    return this.postsService.getMyPosts(
      req.user.userId,
      +page,
      +limit,
      year ? +year : undefined,
      month ? +month : undefined,
    );
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Headers('authorization') authHeader?: string,
  ) {
    const userId = this.getUserIdFromToken(authHeader);
    return this.postsService.findOne(id, userId);
  }

  private getUserIdFromToken(authHeader?: string): string | undefined {
    if (!authHeader) return undefined;
    try {
      const token = authHeader.split(' ')[1];
      if (!token) return undefined;
      const decoded = this.jwtService.verify<{ sub: string }>(token);
      return decoded.sub;
    } catch {
      return undefined;
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('create')
  create(
    @Request() req: RequestWithUser,
    @Body() createPostDto: CreatePostDto,
  ) {
    return this.postsService.create(req.user.userId, createPostDto);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/like')
  toggleLike(@Request() req: RequestWithUser, @Param('id') id: string) {
    return this.postsService.toggleLike(req.user.userId, id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/save')
  toggleSave(@Request() req: RequestWithUser, @Param('id') id: string) {
    return this.postsService.toggleSave(req.user.userId, id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/comments')
  createComment(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
    @Body() createCommentDto: CreateCommentDto,
  ) {
    return this.postsService.createComment(
      req.user.userId,
      id,
      createCommentDto.content,
      createCommentDto.parentId,
    );
  }

  @Get(':id/comments')
  getComments(@Param('id') id: string) {
    return this.postsService.getComments(id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  deletePost(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
    @Query('hard') hard?: string,
  ) {
    const hardDelete = hard === 'true';
    return this.postsService.deletePost(req.user.userId, id, hardDelete);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/visibility')
  updateVisibility(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
    @Body() updateVisibilityDto: UpdateVisibilityDto,
  ) {
    return this.postsService.updateVisibility(
      req.user.userId,
      id,
      updateVisibilityDto.isPublic,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete('comments/:id')
  deleteComment(@Request() req: RequestWithUser, @Param('id') id: string) {
    return this.postsService.deleteComment(req.user.userId, id);
  }
}
